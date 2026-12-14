/* Fumaça subindo da lenha.
 *
 * Canvas, sem biblioteca. As partículas nascem na faixa de baixo da tela —
 * onde a foto tem as brasas — e sobem afinando e abrindo, como fumaça de verdade:
 * ela não sobe reta, ela vagueia e se dissolve ao esfriar.
 *
 * Três decisões que fazem a diferença entre fumaça e "bolinha cinza subindo":
 *
 *   1. Cada partícula ganha uma fase e uma frequência próprias de deriva. Com
 *      um seno só, todas ondulam juntas e o olho lê como padrão, não como ar.
 *   2. O raio cresce enquanto a opacidade cai. Fumaça se expande ao esfriar;
 *      partícula de tamanho fixo lê como fagulha.
 *   3. `lighter` na composição, e cor quente puxada da brasa da foto. Cinza
 *      sobre foto escura some; um creme alaranjado bem fraco lê como calor.
 */

const tela = document.getElementById('fumaca');
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (tela && tela.getContext && !parado) {
  const ctx = tela.getContext('2d', { alpha: true });

  let larg = 0;
  let alt = 0;
  let dpr = 1;

  /* Menos partículas em tela pequena: celular tem menos GPU e a fumaça ocupa
     proporcionalmente mais da tela, então não precisa da mesma quantidade. */
  const quantas = () => (innerWidth < 700 ? 26 : 46);

  let particulas = [];

  const nova = (inicial = false) => ({
    /* Nascem espalhadas na largura, concentradas onde a lenha está acesa. */
    x: Math.random() * larg,
    y: inicial ? Math.random() * alt : alt + Math.random() * 60,
    r: 18 + Math.random() * 46,
    /* Velocidade em px/s, não por quadro: assim 60 Hz e 144 Hz sobem igual. */
    vy: 14 + Math.random() * 26,
    deriva: 8 + Math.random() * 22,
    fase: Math.random() * Math.PI * 2,
    freq: 0.15 + Math.random() * 0.35,
    vida: 0,
    duracao: 7 + Math.random() * 9,
    op: 0.05 + Math.random() * 0.07,
  });

  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2);   /* 3x não melhora fumaça borrada */
    larg = tela.clientWidth;
    alt = tela.clientHeight;
    tela.width = Math.round(larg * dpr);
    tela.height = Math.round(alt * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const alvo = quantas();
    if (particulas.length !== alvo) {
      particulas = Array.from({ length: alvo }, () => nova(true));
    }
  }

  let ultimo = performance.now();

  function quadro(agora) {
    const dt = Math.min((agora - ultimo) / 1000, 0.05);   /* aba oculta volta com salto */
    ultimo = agora;

    ctx.clearRect(0, 0, larg, alt);
    ctx.globalCompositeOperation = 'lighter';

    for (const p of particulas) {
      p.vida += dt;
      p.y -= p.vy * dt;
      p.fase += p.freq * dt;

      const t = p.vida / p.duracao;
      if (t >= 1 || p.y < -p.r * 2) {
        Object.assign(p, nova());
        continue;
      }

      /* Entra e sai suave: nascer e morrer com opacidade cheia pisca. */
      const env = Math.sin(Math.PI * t);
      const x = p.x + Math.sin(p.fase) * p.deriva;
      const raio = p.r * (0.6 + t * 0.9);
      const alpha = p.op * env;

      const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, raio);
      g.addColorStop(0, `rgba(255, 226, 190, ${alpha})`);
      g.addColorStop(0.45, `rgba(232, 160, 92, ${alpha * 0.35})`);
      g.addColorStop(1, 'rgba(232, 160, 92, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, p.y, raio, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(quadro);
  }

  medir();
  addEventListener('resize', medir, { passive: true });
  requestAnimationFrame((t) => {
    ultimo = t;
    quadro(t);
  });
}
