// Line drawing of the engineer at work: two monitors of code and tests,
// a lamp, a mug, headphones on. Drawn in the notebook's ink and paper colours.
export function Workstation({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 340" role="img" aria-label="Drawing of an engineer at a desk with two monitors showing code and tests" className={className}>
<ellipse cx="230" cy="200" rx="205" ry="125" fill="#5B86FF" opacity=".08" />
<ellipse cx="68" cy="170" rx="70" ry="60" fill="#FFD23F" opacity=".35" />
<g stroke="#18171C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
  <path d="M10 240 H450" />
  <path d="M30 252 H430" strokeWidth="2" opacity=".5" />
  <path d="M60 252 V334 M400 252 V334" strokeWidth="3" />
  <g transform="translate(30 0)">
    <rect x="44" y="58" width="150" height="104" rx="8" fill="#FAFAF7" />
    <rect x="54" y="68" width="130" height="84" rx="3" fill="#0D0D12" strokeWidth="0" />
    <path d="M62 80h30" stroke="#B9A7FF" strokeWidth="3.5" /><path d="M98 80h50" stroke="#7BD389" strokeWidth="3.5" />
    <path d="M72 93h62" stroke="#ECEBE6" strokeWidth="3.5" opacity=".65" />
    <path d="M72 106h38" stroke="#FF7A45" strokeWidth="3.5" /><path d="M116 106h34" stroke="#ECEBE6" strokeWidth="3.5" opacity=".65" />
    <path d="M72 119h76" stroke="#5B86FF" strokeWidth="3.5" />
    <path d="M62 132h24" stroke="#B9A7FF" strokeWidth="3.5" /><path d="M62 145h10" stroke="#ECEBE6" strokeWidth="3.5" opacity=".65" />
    <path d="M119 162 V186 M95 186 H143" />
    <rect x="214" y="44" width="166" height="118" rx="8" fill="#FAFAF7" />
    <rect x="224" y="54" width="146" height="98" rx="3" fill="#0D0D12" strokeWidth="0" />
    <path d="M232 68h22" stroke="#7BD389" strokeWidth="3.5" /><path d="M260 68h62" stroke="#ECEBE6" strokeWidth="3.5" opacity=".65" />
    <path d="M232 82h110" stroke="#7BD389" strokeWidth="3.5" />
    <path d="M232 96h96" stroke="#7BD389" strokeWidth="3.5" />
    <path d="M232 110h84" stroke="#FF7A45" strokeWidth="3.5" />
    <path d="M232 124h104" stroke="#7BD389" strokeWidth="3.5" />
    <rect x="232" y="134" width="9" height="11" fill="#FCA311" strokeWidth="0" />
    <path d="M352 62l7 11-7 4-7-4z" fill="#B9A7FF" strokeWidth="0" />
    <path d="M297 162 V186 M270 186 H324" />
  </g>
  <path d="M22 240 h40" /><path d="M42 240 L50 196 L88 174" strokeWidth="3" fill="none" />
  <path d="M82 166 l24 -12 10 20 -24 12z" fill="#FFD23F" />
  <path d="M414 212 h26 v30 h-26z" fill="#FCA311" /><path d="M440 220 q13 4 0 17" fill="none" />
  <path d="M422 202 q-5 -8 0 -14 M432 202 q-5 -8 0 -14" strokeWidth="2.5" opacity=".5" fill="none" />
  <rect x="168" y="212" width="124" height="128" rx="26" fill="#4A4852" />
  <path d="M146 226 H314 L304 241 H156z" fill="#ECEBE6" strokeWidth="3" />
  <path d="M166 233h9M184 233h9M202 233h9M220 233h9M238 233h9M256 233h9M274 233h9" strokeWidth="2" opacity=".55" />
  <path d="M178 266 C176 232 198 212 230 212 C262 212 284 232 282 266 V340 H178 Z" fill="#FAFAF7" />
  <path d="M206 212 C210 232 250 232 254 212" fill="none" />
  <path d="M230 232 V340" strokeDasharray="2 8" strokeWidth="2.5" opacity=".6" />
  <g fill="none" strokeLinecap="round"><path d="M192 262 C178 250 184 238 204 233" stroke="#18171C" strokeWidth="22" /><path d="M192 262 C178 250 184 238 204 233" stroke="#FAFAF7" strokeWidth="15" /></g>
  <g fill="none" strokeLinecap="round"><path d="M268 262 C282 250 276 238 256 233" stroke="#18171C" strokeWidth="22" /><path d="M268 262 C282 250 276 238 256 233" stroke="#FAFAF7" strokeWidth="15" /></g>
  <ellipse cx="205" cy="231" rx="9" ry="6" fill="#C68E63" strokeWidth="2.5" />
  <ellipse cx="255" cy="231" rx="9" ry="6" fill="#C68E63" strokeWidth="2.5" />
  <path d="M220 196 V214 H240 V196" fill="#C68E63" strokeWidth="3" />
  <circle cx="230" cy="168" r="31" fill="#18171C" />
  <path d="M208 160 C214 148 232 144 246 150 M206 172 C208 180 214 188 222 192" stroke="#4A4852" strokeWidth="2.5" fill="none" />
  <path d="M197 172 C194 124 266 124 263 172" stroke="#5B86FF" strokeWidth="7" fill="none" />
  <rect x="188" y="160" width="15" height="30" rx="7.5" fill="#5B86FF" />
  <rect x="257" y="160" width="15" height="30" rx="7.5" fill="#5B86FF" />
</g>
    </svg>
  );
}
