export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Halaman gagal dimuat · Five Fail</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body {
        margin: 0; min-height: 100vh; padding: 1.5rem;
        display: grid; place-items: center;
        font: 15px/1.6 "IBM Plex Sans", system-ui, -apple-system, sans-serif;
        background: #000000; color: #f4f6fa;
      }
      .card {
        width: 100%; max-width: 26rem; text-align: center;
        padding: 2.25rem 1.75rem 1.75rem;
        border: 1px solid #24242b; border-radius: 1rem; background: #101013;
        animation: rise .35s cubic-bezier(.22, 1, .36, 1) both;
      }
      .icon {
        width: 3.5rem; height: 3.5rem; margin: 0 auto 1.25rem;
        display: grid; place-items: center; border-radius: 999px;
        background: rgba(59, 130, 246, .12); border: 1px solid rgba(59, 130, 246, .28); color: #3b82f6;
      }
      h1 { margin: 0; font-size: 1.3rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1.3; }
      p { margin: 0.65rem 0 0; font-size: 0.9rem; color: #b6bdcb; }
      .actions { display: flex; gap: 0.6rem; margin-top: 1.5rem; }
      .actions > * { flex: 1; }
      a, button {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 0.7rem 1rem; border-radius: 0.5rem; border: 1px solid transparent;
        font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer; text-decoration: none;
        transition: background-color .15s ease, border-color .15s ease;
      }
      a:focus-visible, button:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
      .primary { background: #3b82f6; border-color: #3b82f6; color: #fff; }
      .primary:hover { background: #60a5fa; border-color: #60a5fa; }
      .secondary { background: #101013; border-color: #24242b; color: #f4f6fa; }
      .secondary:hover { background: #18181d; border-color: #3b82f6; }
      .foot { margin-top: 1.25rem; font-size: 0.7rem; color: #8e98ab; }
      @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      @media (prefers-reduced-motion: reduce) { .card { animation: none; } }
      @media (max-width: 380px) { .actions { flex-direction: column; } }
    </style>
  </head>
  <body>
    <main class="card" role="alert">
      <div class="icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
      </div>
      <h1>Halaman gagal dimuat</h1>
      <p>Terjadi kesalahan di sisi kami. Coba kembali ke halaman sebelumnya atau pulang ke beranda.</p>
      <div class="actions">
        <button class="primary" onclick="history.length > 1 ? history.back() : (window.location.href = '/')">Coba lagi</button>
        <a class="secondary" href="/">Ke beranda</a>
      </div>
      <p class="foot">Five Fail</p>
    </main>
  </body>
</html>`;
}
