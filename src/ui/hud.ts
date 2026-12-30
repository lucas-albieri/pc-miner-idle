// HUD base (placeholder visual — layout final depende de aprovação do Lucas)
export function renderHud() {
  const left = document.getElementById('hud-left')!;
  left.innerHTML = `
    <div class="space-y-4 text-sm">
      <div>
        <div class="flex justify-between"><span>🔋 Battery</span><span>100%</span></div>
        <div class="h-3 rounded bg-black/40 mt-1"><div class="h-3 rounded bg-green-400" style="width:100%"></div></div>
      </div>
      <div class="flex justify-between"><span>My power</span><strong id="power">0 Gh/s</strong></div>
      <div class="flex justify-between"><span>Network power</span><strong class="text-green-400">—</strong></div>
      <div class="flex justify-between"><span>Block reward</span><strong class="text-pink-400">= 0</strong></div>
      <hr class="border-white/10" />
      <p class="text-white/60">Clique num slot pra comprar a mesa, na mesa pra comprar o PC e no PC pra upar as peças.</p>
      <p class="text-white/60">Mova a câmera com WASD ou arrastando o mouse.</p>
    </div>`;

  const top = document.getElementById('hud-top')!;
  top.innerHTML = `
    <span class="font-semibold">Rooms: 1</span>
    <button class="rounded bg-cyan-400 text-black font-bold px-3 py-1">+</button>
    <span class="ml-auto" id="coins">🪙 0</span>
    <span>💎 0</span>
    <button class="rounded bg-white/10 px-3 py-1">EDIT</button>
    <button class="rounded bg-yellow-400 text-black font-bold px-3 py-1">AUTOSET</button>`;
}
