export function renderHud() {
  const left = document.getElementById('hud-left')!;
  left.innerHTML = `
    <section class="sidebar-section battery-section">
      <div class="sidebar-heading">
        <span><span class="heading-icon">⚡</span> Bateria <span class="muted">(3)</span></span>
        <span class="heading-tools">ⓘ <span class="chevron">⌄</span></span>
      </div>
      <div class="battery-row">
        <div class="battery-meter" role="img" aria-label="Bateria: 3 de 6 segmentos">
          <i class="charged"></i><i class="charged"></i><i class="charged"></i>
          <i></i><i></i><i></i>
        </div>
        <button class="charge-button" type="button" disabled>CARREGAR</button>
      </div>
    </section>

    <section class="sidebar-section stat-section">
      <div class="sidebar-heading">
        <span>▣ Meu poder <span class="muted">ⓘ</span></span>
        <span class="chevron">⌄</span>
      </div>
      <div class="stat-line"><span>Total</span><strong id="power">0 Gh/s</strong></div>
    </section>

    <section class="sidebar-section stat-section">
      <div class="sidebar-heading">
        <span>◉ Poder da rede <span class="muted">ⓘ</span></span>
        <span class="chevron">⌄</span>
      </div>
      <div class="stat-line"><span>Total</span><strong class="network-value">—</strong></div>
    </section>

    <section class="sidebar-section stat-section reward-section">
      <div class="sidebar-heading">
        <span>🏆 Recompensa do bloco</span>
        <span class="chevron">⌄</span>
      </div>
      <div class="stat-line"><span>Sua recompensa</span><strong class="reward-value">= 0</strong></div>
      <div class="reward-track"><span></span></div>
    </section>

    <section class="quests-section">
      <div class="quest-tabs">
        <button class="quest-tab active" type="button">Diárias <span>0</span></button>
        <button class="quest-tab" type="button">Semanais <span>0</span></button>
      </div>
      <div class="quest-timer">◷ <span>Missões em breve</span></div>
      <article class="quest-card">
        <span class="quest-reward"><i class="coin-icon" aria-hidden="true">C</i><small>15</small></span>
        <div class="quest-copy">
          <strong>Primeiro upgrade</strong>
          <span>Melhore uma peça do PC</span>
          <div class="quest-progress"><i></i></div>
        </div>
        <span class="quest-count">0/1</span>
      </article>
      <article class="quest-card">
        <span class="quest-reward"><i class="coin-icon" aria-hidden="true">C</i><small>25</small></span>
        <div class="quest-copy">
          <strong>Expandir a sala</strong>
          <span>Compre uma nova mesa</span>
          <div class="quest-progress"><i></i></div>
        </div>
        <span class="quest-count">0/1</span>
      </article>
      <button class="more-quests" type="button" disabled>MAIS MISSÕES</button>
    </section>
    <p class="camera-hint">Câmera: WASD ou arraste o mouse</p>`;

  const top = document.getElementById('hud-top')!;
  top.innerHTML = `
    <div class="room-controls"><span class="rooms-label">Salas:</span><span class="room-count">1</span>
      <button class="add-room" type="button" aria-label="Adicionar sala">+</button></div>
    <div class="currency-pill"><i class="coin-icon" aria-hidden="true">C</i><span id="coins">0</span><span class="currency-plus">+</span></div>
    <div class="currency-pill gem-pill">💎 0 <span class="currency-plus">+</span></div>
    <button class="toolbar-button edit-button" type="button">⚙ EDITAR</button>
    <button class="toolbar-button autoset-button" type="button">⇩ AUTOSET</button>`;
}
