import {ui,localizeNote,onLanguageChange} from './i18n.js?v=continuouswalls1';
const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=<>[]{}";

export class NoteReader {
  constructor() {
    this.overlay = document.getElementById("noteOverlay");
    this.rainCanvas = document.getElementById("noteRain");
    this.rainContext = this.rainCanvas.getContext("2d");
    this.title = document.getElementById("noteTitle");
    this.text = document.getElementById("noteText");
    this.hint = document.getElementById("noteHint");
    this.isOpen = false;
    this.complete = false;
    this.activeNote = null;
    this.startedAt = 0;
    this.raf = 0;
    this.columns = [];
    this.onClose = null;
    onLanguageChange(()=>{if(this.isOpen){this.displayNote=localizeNote(this.activeNote);this.title.textContent=this.activeNote.id?.startsWith("jack-note-")?ui("ui-043"):this.displayNote.title;this.revealAll();}});
  }

  setHint(target) {
    this.hint.textContent = target?.type==="endingdoor" ? ui(target.choice==="life"?"ui-038":"ui-039") : ui("ui-037");
    this.hint.hidden = !target || this.isOpen;
  }

  open(note) {
    this.activeNote = note;
    this.displayNote=localizeNote(note);
    this.isOpen = true;
    this.complete = false;
    this.startedAt = performance.now();
    this.title.textContent = note.id?.startsWith("jack-note-") ? ui("ui-043") : this.displayNote.title;
    this.overlay.dataset.noteStyle = note.style || "plain";
    this.text.textContent = "";
    this.hint.hidden = true;
    this.overlay.hidden = false;
    this.text.parentElement.scrollTop=0;
    this.resizeRain();
    this.resetColumns();
    cancelAnimationFrame(this.raf);
    this.animate();
  }

  resizeRain() {
    this.rainCanvas.width = window.innerWidth;
    this.rainCanvas.height = window.innerHeight;
    this.rainContext.font = "12px monospace";
    this.rainContext.textBaseline = "top";
  }

  resetColumns() {
    const count = Math.ceil(this.rainCanvas.width / 16);
    this.columns = Array.from({ length: count }, (_, i) => ({
      x: i * 16,
      y: -Math.random() * this.rainCanvas.height,
      speed: 1.2 + Math.random() * 3.2,
      glyph: Math.floor(Math.random() * GLYPHS.length)
    }));
  }

  animate = () => {
    if (!this.isOpen) return;
    const now = performance.now();
    if (!this.complete && this.activeNote) {
      const count = Math.min(this.displayNote.body.length, Math.floor((now - this.startedAt) / 24));
      this.text.textContent = this.displayNote.body.slice(0, count);
      if(count===this.displayNote.body.length)this.complete=true;
    }

    const ctx = this.rainContext;
    ctx.fillStyle = "rgba(0,0,0,0.13)";
    ctx.fillRect(0, 0, this.rainCanvas.width, this.rainCanvas.height);
    for (const column of this.columns) {
      ctx.fillStyle = "rgba(0,255,0,0.5106)";
      ctx.fillText(GLYPHS[column.glyph], column.x, column.y);
      column.y += column.speed;
      column.glyph = (column.glyph + 7) % GLYPHS.length;
      if (column.y > this.rainCanvas.height + 20) {
        column.y = -Math.random() * 180;
        column.speed = 1.2 + Math.random() * 3.2;
      }
    }
    this.raf = requestAnimationFrame(this.animate);
  };

  revealAll() {
    if (!this.activeNote) return;
    this.complete = true;
    this.text.textContent = this.displayNote.body;
  }

  close() {
    const closedNote=this.activeNote;
    this.isOpen = false;
    this.activeNote = null;
    this.overlay.hidden = true;
    this.hint.hidden = true;
    cancelAnimationFrame(this.raf);
    if(closedNote&&this.onClose)this.onClose(closedNote);
  }
}
