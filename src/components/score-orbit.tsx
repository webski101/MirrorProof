export function ScoreOrbit({score,label,size="large"}:{score:number;label:string;size?:"large"|"small"}) {
  const dim=size==="large"?"size-44":"size-28";
  return <div className={`score-ring grid ${dim} shrink-0 place-items-center rounded-full p-[10px]`} style={{"--score":score} as React.CSSProperties}><div className="score-orbit__inner"><div><div className={size==="large"?"score-orbit__value":"font-[family-name:var(--font-display)] text-3xl font-semibold tracking-[-.05em]"}>{score}</div><div className="score-orbit__label">{label}</div></div></div></div>;
}
