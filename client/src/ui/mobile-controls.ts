import { getGameState } from '../test-hook';

type MobileApi = Window & {
  __sendMoveIntent__?: (targetX: number, targetZ: number) => void;
  __attack__?: () => void;
};

const STYLE_ID = 'erendor-mobile-controls-style';
const ROOT_ID = 'erendor-mobile-controls';

function addStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #${ROOT_ID} { position:fixed; inset:0; z-index:30; pointer-events:none; display:none;
      padding-bottom:env(safe-area-inset-bottom); }
    #${ROOT_ID} .emc-stick, #${ROOT_ID} .emc-attack { pointer-events:auto; touch-action:none;
      user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    #${ROOT_ID} .emc-stick { position:absolute; left:18px; bottom:22px; width:116px; height:116px;
      border:2px solid rgba(255,255,255,.65); border-radius:50%; background:rgba(12,18,28,.42);
      box-shadow:0 3px 18px rgba(0,0,0,.35); }
    #${ROOT_ID} .emc-thumb { position:absolute; width:48px; height:48px; left:32px; top:32px;
      border-radius:50%; background:rgba(235,235,235,.78); border:2px solid rgba(255,255,255,.9);
      box-shadow:0 2px 8px rgba(0,0,0,.35); }
    #${ROOT_ID} .emc-attack { position:absolute; right:22px; bottom:38px; width:72px; height:72px;
      border-radius:50%; border:2px solid #f4d58a; color:#fff; font-weight:800; font-size:14px;
      background:radial-gradient(circle at 35% 25%, #b85a38, #542019 78%);
      box-shadow:0 3px 16px rgba(0,0,0,.45); }
    @media (max-width: 700px) {
      #skill-hotbar { bottom:calc(22px + env(safe-area-inset-bottom)) !important; gap:5px !important; }
      #skill-hotbar button { width:40px !important; height:40px !important; }
    }
    @media (pointer: coarse) and (orientation: landscape) {
      #${ROOT_ID} .emc-stick { left:22px; bottom:14px; width:104px; height:104px; }
      #${ROOT_ID} .emc-thumb { left:28px; top:28px; width:44px; height:44px; }
      #${ROOT_ID} .emc-attack { right:24px; bottom:24px; width:66px; height:66px; }
    }
    @media (pointer: coarse) { #${ROOT_ID} { display:block; } }
  `;
  document.head.appendChild(style);
}

export function mountMobileControls(): void {
  if (document.getElementById(ROOT_ID)) return;
  addStyles();

  const root = document.createElement('div');
  root.id = ROOT_ID;
  root.innerHTML = `
    <div class="emc-stick" aria-label="Movement joystick"><div class="emc-thumb"></div></div>
    <button class="emc-attack" type="button">SALDIR</button>
  `;
  document.body.appendChild(root);

  const stick = root.querySelector<HTMLElement>('.emc-stick');
  const thumb = root.querySelector<HTMLElement>('.emc-thumb');
  const attack = root.querySelector<HTMLButtonElement>('.emc-attack');
  if (!stick || !thumb || !attack) return;

  let activePointer: number | null = null;
  let axisX = 0;
  let axisY = 0;
  let moveTimer: ReturnType<typeof setInterval> | null = null;

  const stop = (): void => {
    activePointer = null;
    axisX = 0;
    axisY = 0;
    thumb.style.transform = 'translate(0px, 0px)';
    if (moveTimer) clearInterval(moveTimer);
    moveTimer = null;
  };

  const sendMove = (): void => {
    const magnitude = Math.hypot(axisX, axisY);
    if (magnitude < 0.18) return;
    const state = getGameState();
    const api = window as MobileApi;
    const distance = 7;
    api.__sendMoveIntent__?.(
      state.player.x + (axisX / magnitude) * distance,
      state.player.z + (axisY / magnitude) * distance
    );
  };

  stick.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    activePointer = event.pointerId;
    stick.setPointerCapture(event.pointerId);
    updateStick(event);
    sendMove();
    if (moveTimer) clearInterval(moveTimer);
    moveTimer = setInterval(sendMove, 350);
  });

  const updateStick = (event: PointerEvent): void => {
    if (activePointer !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = stick.getBoundingClientRect();
    const radius = rect.width * 0.32;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    const px = dx * scale;
    const py = dy * scale;
    axisX = px / radius;
    axisY = py / radius;
    thumb.style.transform = `translate(${px}px, ${py}px)`;
  };

  stick.addEventListener('pointermove', updateStick);
  stick.addEventListener('pointerup', (event) => {
    event.preventDefault();
    event.stopPropagation();
    stop();
  });
  stick.addEventListener('pointercancel', stop);
  stick.addEventListener('lostpointercapture', stop);

  attack.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    (window as MobileApi).__attack__?.();
  });
  attack.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
}
