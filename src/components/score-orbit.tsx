export function ScoreOrbit({score,label,size="large"}:{score:number;label:string;size?:"large"|"small"}) {
  const dim=size==="large"?"size-44":"size-28";
  return <div className={`score-ring grid ${dim} shrink-0 place-items-center rounded-full p-[10px]`} style={{"--score":score} as React.CSSProperties}><div className="grid size-full place-items-center rounded-full bg-white text-center"><div><div className={size==="large"?"text-5xl font-semibold tracking-[-.06em]":"text-3xl font-semibold tracking-[-.05em]"}>{score}</div><div className="mt-1 text-[11px] font-bold uppercase tracking-[.12em] text-[#69707d]">{label}</div></div></div></div>;
}
