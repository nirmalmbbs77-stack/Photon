/**
 * Self-contained atmospheric fine-art photographic plates rendered as crisp,
 * offline-safe SVG data URLs so every tile in the 24+ memory journal loads
 * instantaneously with zero external network failures and genuine canvas color extraction.
 */
function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

const GRAIN = `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.09"/></feComponentTransfer></filter>`;

export const EDITORIAL_PLATES = {
  goldenRidgeSilhouette: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D8D2C5"/>
          <stop offset="46%" stop-color="#C69D63"/>
          <stop offset="76%" stop-color="#5B381B"/>
          <stop offset="100%" stop-color="#0B0907"/>
        </linearGradient>
        <radialGradient id="sun" cx="62%" cy="62%" r="36%">
          <stop offset="0%" stop-color="#FFF2D6" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#E59E4D" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#221308" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#sky)"/>
      <rect width="300" height="410" fill="url(#sun)"/>
      <path d="M0 240 Q95 208 185 232 T300 222 L300 410 L0 410 Z" fill="#1C140E"/>
      <path d="M0 290 Q110 264 210 288 T300 278 L300 410 L0 410 Z" fill="#0B0908"/>
      <path d="M135 205 C140 185 158 182 162 203 L172 248 L194 252 L192 260 L166 263 L170 315 L154 315 L146 276 L132 315 L118 315 L128 260 L96 244 L132 232 Z" fill="#080706"/>
      <ellipse cx="152" cy="252" rx="76" ry="8" transform="rotate(-14 152 252)" fill="#F9E5C0" opacity="0.88"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  dimGallerySalon: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="lamp" cx="48%" cy="32%" r="62%">
          <stop offset="0%" stop-color="#6B4D2B" stop-opacity="0.82"/>
          <stop offset="60%" stop-color="#1E1711" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#070605"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#lamp)"/>
      <g stroke="#8A6A42" stroke-width="3" fill="#18130E">
        <rect x="26" y="74" width="84" height="106" rx="2"/>
        <rect x="128" y="56" width="114" height="92" rx="2"/>
        <rect x="132" y="164" width="66" height="84" rx="2"/>
        <rect x="214" y="164" width="62" height="72" rx="2"/>
        <rect x="28" y="196" width="82" height="62" rx="2"/>
      </g>
      <rect x="34" y="82" width="68" height="90" fill="#3B2B1C"/>
      <circle cx="68" cy="124" r="22" fill="#A67A44" opacity="0.65"/>
      <rect x="136" y="64" width="98" height="76" fill="#2A2016"/>
      <path d="M136 122 Q178 96 234 114 L234 140 L136 140 Z" fill="#8C6234" opacity="0.7"/>
      <rect x="140" y="172" width="50" height="68" fill="#342619"/>
      <rect x="14" y="294" width="272" height="96" rx="18" fill="#100C09"/>
      <rect x="28" y="308" width="244" height="58" rx="12" fill="#1C1510"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  blueStudyWall: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#13252C"/>
          <stop offset="68%" stop-color="#1D3E48"/>
          <stop offset="100%" stop-color="#0B1316"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#wall)"/>
      <g stroke="#B89B6A" stroke-width="2.5">
        <rect x="24" y="48" width="54" height="72" fill="#23373E"/>
        <rect x="92" y="38" width="76" height="58" fill="#342A1E"/>
        <rect x="182" y="48" width="46" height="64" fill="#1A2C32"/>
        <rect x="240" y="62" width="40" height="52" fill="#2D251C"/>
        <rect x="30" y="134" width="66" height="54" fill="#2D3D42"/>
        <rect x="110" y="110" width="58" height="82" fill="#463726"/>
        <rect x="182" y="126" width="88" height="64" fill="#22363C"/>
        <rect x="34" y="202" width="54" height="52" fill="#1A292E"/>
        <rect x="104" y="206" width="74" height="50" fill="#2A3A40"/>
        <rect x="192" y="204" width="72" height="52" fill="#382C1E"/>
      </g>
      <rect x="18" y="294" width="264" height="96" rx="16" fill="#162933"/>
      <rect x="52" y="302" width="46" height="42" rx="10" fill="#D4A646" opacity="0.9"/>
      <rect x="196" y="302" width="46" height="42" rx="10" fill="#C9963A" opacity="0.88"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  duskProfilePortrait: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#8A7B5F"/>
          <stop offset="48%" stop-color="#56452E"/>
          <stop offset="100%" stop-color="#0E0B08"/>
        </linearGradient>
        <radialGradient id="rim" cx="68%" cy="46%" r="48%">
          <stop offset="0%" stop-color="#E5B976" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#1A130C" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#bg)"/>
      <rect width="300" height="410" fill="url(#rim)"/>
      <ellipse cx="152" cy="174" rx="54" ry="66" fill="#120E0B"/>
      <path d="M98 164 C94 114 134 94 168 104 C198 114 214 150 202 204 C194 234 186 244 176 254 L118 254 C102 232 100 198 98 164 Z" fill="#0B0907"/>
      <path d="M58 410 C68 320 98 282 148 278 C202 276 238 318 248 410 Z" fill="#090706"/>
      <path d="M188 122 C202 146 202 184 186 218" stroke="#E4B774" stroke-width="2.5" fill="none" opacity="0.65"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  crimsonTaillightBlur: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ECE7E2"/>
          <stop offset="44%" stop-color="#B7A99F"/>
          <stop offset="68%" stop-color="#271E1D"/>
          <stop offset="100%" stop-color="#0A0909"/>
        </linearGradient>
        <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FF3D1F" stop-opacity="0.95"/>
          <stop offset="48%" stop-color="#FF6B35" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#FF3D1F" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#fog)"/>
      <rect x="0" y="220" width="300" height="190" fill="#120F0F"/>
      <path d="M44 242 C72 214 148 208 214 222 L268 244 L268 272 L26 272 Z" fill="#090808"/>
      <rect x="0" y="246" width="160" height="14" rx="7" fill="url(#streak)"/>
      <rect x="0" y="274" width="210" height="28" rx="14" fill="url(#streak)" opacity="0.4"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  chalkGtMotion: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="trees" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C6C4B8"/>
          <stop offset="35%" stop-color="#4A4E3C"/>
          <stop offset="64%" stop-color="#292C23"/>
          <stop offset="100%" stop-color="#171717"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#trees)"/>
      <g opacity="0.22" stroke="#DCE0CE" stroke-width="6">
        <line x1="0" y1="90" x2="300" y2="84"/>
        <line x1="0" y1="138" x2="300" y2="132"/>
        <line x1="0" y1="184" x2="300" y2="178"/>
      </g>
      <rect x="0" y="254" width="300" height="156" fill="#2A2B2A"/>
      <path d="M48 264 C84 236 144 234 198 248 L244 260 C252 262 254 274 246 278 L48 278 C38 276 40 268 48 264 Z" fill="#EAEBE6"/>
      <path d="M102 248 L156 245 L186 258 L98 258 Z" fill="#181B1D"/>
      <circle cx="88" cy="276" r="18" fill="#0E0F10" stroke="#7A7D80" stroke-width="3"/>
      <circle cx="212" cy="276" r="18" fill="#0E0F10" stroke="#7A7D80" stroke-width="3"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  canyonDuskGt: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="blueDusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2D4A78"/>
          <stop offset="52%" stop-color="#5676A6"/>
          <stop offset="68%" stop-color="#764C3B"/>
          <stop offset="100%" stop-color="#1E1410"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#blueDusk)"/>
      <path d="M0 248 Q128 212 300 240 L300 410 L0 410 Z" fill="#2E1D15"/>
      <path d="M0 296 L300 226 L300 326 L0 398 Z" fill="#462F24"/>
      <path d="M106 254 L166 238 L216 242 L224 256 L104 274 Z" fill="#C9422D"/>
      <circle cx="132" cy="268" r="10" fill="#111"/>
      <circle cx="198" cy="256" r="10" fill="#111"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  silverApexDuo: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4A4C50"/>
          <stop offset="50%" stop-color="#242528"/>
          <stop offset="100%" stop-color="#0B0B0C"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#mono)"/>
      <path d="M-20 120 Q160 200 320 380" stroke="#7E828A" stroke-width="26" fill="none" opacity="0.22"/>
      <path d="M-20 180 Q140 250 280 410" stroke="#A6AAB3" stroke-width="10" fill="none" opacity="0.18"/>
      <g transform="rotate(24 110 185)">
        <rect x="44" y="156" width="112" height="50" rx="18" fill="#D2D5DC"/>
        <rect x="74" y="166" width="48" height="30" rx="8" fill="#18191C"/>
      </g>
      <g transform="rotate(24 195 256)">
        <rect x="128" y="226" width="122" height="54" rx="18" fill="#B5B9C2"/>
        <rect x="162" y="236" width="52" height="32" rx="8" fill="#131417"/>
      </g>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  midnightTrackRed: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="asphalt" cx="50%" cy="62%" r="65%">
          <stop offset="0%" stop-color="#2B322E"/>
          <stop offset="100%" stop-color="#111412"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#asphalt)"/>
      <ellipse cx="152" cy="270" rx="92" ry="20" fill="#060707" opacity="0.78"/>
      <path d="M68 258 C94 236 168 232 224 252 L242 266 L64 268 Z" fill="#A82424"/>
      <path d="M114 244 L168 242 L192 254 L106 254 Z" fill="#16181A"/>
      <circle cx="102" cy="268" r="14" fill="#0C0D0E" stroke="#C4C8CC" stroke-width="2.5"/>
      <circle cx="206" cy="268" r="14" fill="#0C0D0E" stroke="#C4C8CC" stroke-width="2.5"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  thresholdSilhouette: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="doorGlow" cx="56%" cy="48%" r="55%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.96"/>
          <stop offset="42%" stop-color="#9CA3B2" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#050506" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="#050506"/>
      <rect x="112" y="72" width="112" height="278" fill="#E8EBF0"/>
      <rect width="300" height="410" fill="url(#doorGlow)"/>
      <circle cx="168" cy="170" r="20" fill="#08080A"/>
      <path d="M138 214 C142 192 194 192 198 214 L204 350 L132 350 Z" fill="#08080A"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  cyanTransitBlur: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="night" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#07121A"/>
          <stop offset="50%" stop-color="#11384D"/>
          <stop offset="100%" stop-color="#05080B"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#night)"/>
      <rect x="-20" y="164" width="340" height="22" transform="rotate(-12 150 175)" fill="#38BDF8" opacity="0.68"/>
      <rect x="-20" y="218" width="340" height="10" transform="rotate(-12 150 223)" fill="#F97316" opacity="0.72"/>
      <circle cx="218" cy="116" r="46" fill="#0EA5E9" opacity="0.24"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  amberCorridor: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="warm" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#3E2A18"/>
          <stop offset="48%" stop-color="#8B5A2B"/>
          <stop offset="100%" stop-color="#120C07"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#warm)"/>
      <rect x="28" y="42" width="96" height="320" fill="#18120C" opacity="0.78"/>
      <ellipse cx="188" cy="212" rx="44" ry="96" fill="#D98B3B" opacity="0.42"/>
      <circle cx="186" cy="148" r="24" fill="#2A1A0E"/>
      <path d="M148 390 L162 184 L212 184 L228 390 Z" fill="#22140A" opacity="0.88"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  velvetQuiet: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="plum" cx="52%" cy="42%" r="60%">
          <stop offset="0%" stop-color="#7D3E5E" stop-opacity="0.78"/>
          <stop offset="60%" stop-color="#271222"/>
          <stop offset="100%" stop-color="#09050A"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#plum)"/>
      <circle cx="152" cy="182" r="46" fill="#160B15"/>
      <path d="M84 410 C98 292 206 292 220 410 Z" fill="#120811"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  sunlitCanopyPortrait: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="goldLeaf" cx="46%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#E7C07D"/>
          <stop offset="52%" stop-color="#6B5831"/>
          <stop offset="100%" stop-color="#14130A"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#goldLeaf)"/>
      <circle cx="88" cy="108" r="34" fill="#F8E2B0" opacity="0.34"/>
      <circle cx="216" cy="134" r="44" fill="#A68B46" opacity="0.32"/>
      <ellipse cx="150" cy="188" rx="48" ry="58" fill="#2A1E15"/>
      <path d="M74 410 C84 294 216 294 226 410 Z" fill="#1E1711"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  botanicalPortrait: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="emerald" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1F4A36"/>
          <stop offset="55%" stop-color="#3E6E46"/>
          <stop offset="100%" stop-color="#0F1C14"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#emerald)"/>
      <circle cx="152" cy="176" r="52" fill="#D99B72" opacity="0.88"/>
      <path d="M98 188 C98 112 206 112 206 188 C206 238 192 268 152 268 C112 268 98 238 98 188 Z" fill="#18120F" opacity="0.55"/>
      <path d="M68 410 C84 296 220 296 236 410 Z" fill="#18241C"/>
      <circle cx="222" cy="112" r="26" fill="#E39D52" opacity="0.48"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  coastalBreezePortrait: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="coast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6C8CA8"/>
          <stop offset="52%" stop-color="#3B5B6E"/>
          <stop offset="100%" stop-color="#111D24"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#coast)"/>
      <ellipse cx="152" cy="178" rx="46" ry="56" fill="#CFA17E"/>
      <path d="M94 174 C102 108 202 108 212 198 C202 248 184 268 152 268 C118 268 94 236 94 174 Z" fill="#1E1814" opacity="0.52"/>
      <path d="M72 410 C90 298 214 298 232 410 Z" fill="#1A2C36"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  emberSilhouette: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="ember" cx="55%" cy="46%" r="58%">
          <stop offset="0%" stop-color="#F26A2E"/>
          <stop offset="56%" stop-color="#782311"/>
          <stop offset="100%" stop-color="#120604"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#ember)"/>
      <circle cx="164" cy="158" r="34" fill="#0B0605"/>
      <path d="M110 410 L132 204 L196 204 L218 410 Z" fill="#0B0605"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  moonlitOceanSwell: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#132238"/>
          <stop offset="48%" stop-color="#284B70"/>
          <stop offset="100%" stop-color="#070E18"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#ocean)"/>
      <ellipse cx="150" cy="186" rx="88" ry="18" fill="#A9D2F5" opacity="0.28"/>
      <path d="M0 226 Q75 208 150 226 T300 226 L300 410 L0 410 Z" fill="#0D1C2E"/>
      <path d="M0 282 Q90 264 180 284 T300 278 L300 410 L0 410 Z" fill="#07101C"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  crimsonBalaclava: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="slate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#283546"/>
          <stop offset="100%" stop-color="#0C1118"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#slate)"/>
      <ellipse cx="150" cy="190" rx="64" ry="78" fill="#A11E2B"/>
      <rect x="114" y="164" width="72" height="24" rx="12" fill="#2A1D1B"/>
      <path d="M68 410 C82 296 218 296 232 410 Z" fill="#181F29"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  neonDualPortrait: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="cyanL" cx="24%" cy="46%" r="58%">
          <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="#080B12" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="amberR" cx="78%" cy="54%" r="58%">
          <stop offset="0%" stop-color="#EA580C" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#080B12" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="#080B12"/>
      <rect width="300" height="410" fill="url(#cyanL)"/>
      <rect width="300" height="410" fill="url(#amberR)"/>
      <circle cx="150" cy="176" r="46" fill="#0A0D14"/>
      <path d="M74 410 C90 296 210 296 226 410 Z" fill="#0A0D14"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  windowSunbeam: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E1812"/>
          <stop offset="50%" stop-color="#6E5233"/>
          <stop offset="100%" stop-color="#120E0A"/>
        </linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#beam)"/>
      <polygon points="0,78 300,192 300,322 0,186" fill="#F2CA85" opacity="0.58"/>
      <rect x="136" y="0" width="12" height="410" fill="#130E0A" opacity="0.72"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),

  cobaltMoonProfile: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 410">
      <defs>
        ${GRAIN}
        <radialGradient id="cobalt" cx="50%" cy="44%" r="60%">
          <stop offset="0%" stop-color="#B8D4EE"/>
          <stop offset="50%" stop-color="#355576"/>
          <stop offset="100%" stop-color="#091019"/>
        </radialGradient>
      </defs>
      <rect width="300" height="410" fill="url(#cobalt)"/>
      <circle cx="150" cy="166" r="44" fill="#0A1018"/>
      <path d="M76 410 C92 288 208 288 224 410 Z" fill="#0A1018"/>
      <rect width="300" height="410" filter="url(#g)"/>
    </svg>
  `),
};
