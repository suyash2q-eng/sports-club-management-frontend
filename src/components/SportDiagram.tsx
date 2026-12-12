import type { Sport } from "@/types";

type DiagramKind =
  | "football"
  | "basketball"
  | "cricket"
  | "tennis"
  | "badminton"
  | "table-tennis"
  | "volleyball"
  | "swimming"
  | "athletics"
  | "cycling"
  | "archery"
  | "squash";

function SportGeometry({ kind }: { kind: DiagramKind }) {
  switch (kind) {
    case "football":
      return (
        <g className="sport-lines">
          <path d="M72 54h616v352H72zM380 54v352" />
          <circle cx="380" cy="230" r="66" />
          <circle cx="380" cy="230" r="3" />
          <path d="M72 135h92v190H72m616-190h-92v190h92M72 181h36v98H72m616-98h-36v98h36" />
          <circle cx="132" cy="230" r="3" />
          <circle cx="628" cy="230" r="3" />
          <path className="sport-route" d="M174 315c68-6 76-103 155-85s88 78 165 20" />
          <g className="sport-markers">
            <circle cx="174" cy="315" r="8" /><circle cx="288" cy="239" r="8" />
            <circle cx="381" cy="230" r="8" /><circle cx="494" cy="250" r="8" />
            <circle cx="560" cy="202" r="8" />
          </g>
        </g>
      );
    case "basketball":
      return (
        <g className="sport-lines">
          <path d="M72 54h616v352H72zM380 54v352" />
          <circle cx="380" cy="230" r="63" />
          <path d="M72 143h110v174H72m616-174H578v174h110M72 148c85 0 130 38 130 82s-45 82-130 82m616-164c-85 0-130 38-130 82s45 82 130 82" />
          <path d="M92 207h17v46H92m559-46h17v46h-17" />
          <path className="sport-route" d="M166 290c52-88 122-97 186-60s101 9 142-44" />
          <circle className="sport-ball" cx="494" cy="186" r="11" />
        </g>
      );
    case "cricket":
      return (
        <g className="sport-lines">
          <ellipse cx="380" cy="230" rx="294" ry="166" />
          <ellipse cx="380" cy="230" rx="199" ry="112" />
          <path d="M348 167h64v126h-64zM339 178h82m-82 104h82" />
          <path d="M344 162v14m12-14v14m12-14v14m12 112v14m12-14v14m12-14v14" />
          <path className="sport-route" d="M380 230c54-38 105-49 155-37s89 31 128 20" />
          <g className="sport-markers">
            <circle cx="215" cy="137" r="8" /><circle cx="260" cy="321" r="8" />
            <circle cx="505" cy="193" r="8" /><circle cx="602" cy="270" r="8" />
            <circle cx="380" cy="230" r="7" />
          </g>
        </g>
      );
    case "tennis":
      return (
        <g className="sport-lines">
          <path d="M166 54h428v352H166zM204 54v352m352-352v352M166 125h428m-428 210h428M380 125v210" />
          <path d="M166 230h428" strokeDasharray="3 5" />
          <path className="sport-route" d="M240 280c47-78 87-72 140-29s93 45 140-31" />
          <circle className="sport-ball" cx="520" cy="220" r="10" />
        </g>
      );
    case "badminton":
      return (
        <g className="sport-lines">
          <path d="M166 54h428v352H166zM207 54v352m346-352v352M166 108h428m-428 244h428M166 230h428" />
          <path d="M380 54v352" strokeDasharray="4 5" />
          <path className="sport-route" d="M275 286c50-90 104-103 146-47s86 54 120-30" />
          <path className="sport-ball" d="m536 189 17 7-4 17-14-8z" />
        </g>
      );
    case "table-tennis":
      return (
        <g className="sport-lines">
          <path d="m180 93 400 0 46 274H134z" />
          <path d="m380 94 0 273M134 230h492m-446-137-46 274m400-274 46 274" />
          <path d="M380 208v44" strokeWidth="3" />
          <path className="sport-route" d="M221 275c62-94 100-87 159-45s97 30 159-65" />
          <circle className="sport-ball" cx="540" cy="165" r="9" />
          <path d="m194 286 22 14 20-30-22-14z" />
        </g>
      );
    case "volleyball":
      return (
        <g className="sport-lines">
          <path d="M72 54h616v352H72zM380 54v352M72 142h308m0 0h308" />
          <path d="M366 49v362m28-362v362" strokeDasharray="3 4" />
          <path className="sport-route" d="M194 294c42-114 112-134 183-57s125 77 194-40" />
          <g className="sport-markers">
            <circle cx="177" cy="125" r="8" /><circle cx="272" cy="107" r="8" />
            <circle cx="284" cy="288" r="8" /><circle cx="486" cy="115" r="8" />
            <circle cx="574" cy="131" r="8" /><circle cx="485" cy="291" r="8" />
          </g>
          <circle className="sport-ball" cx="553" cy="194" r="10" />
        </g>
      );
    case "swimming":
      return (
        <g className="sport-lines">
          <path d="M72 54h616v352H72z" />
          {[112, 164, 216, 268, 320, 372].map((y) => (
            <g key={y}>
              <path d={`M72 ${y}h616`} />
              <path className="sport-lane-rope" d={`M86 ${y}h588`} />
            </g>
          ))}
          <path d="M120 54v352m12-352v352m-24-352v352m496-352v352m12-352v352m-24-352v352" />
          <g className="sport-markers">
            <circle cx="258" cy="138" r="7" /><circle cx="414" cy="242" r="7" />
            <circle cx="536" cy="345" r="7" />
          </g>
        </g>
      );
    case "athletics":
      return (
        <g className="sport-lines">
          <ellipse cx="380" cy="230" rx="300" ry="168" />
          <ellipse cx="380" cy="230" rx="277" ry="151" />
          <ellipse cx="380" cy="230" rx="254" ry="134" />
          <ellipse cx="380" cy="230" rx="231" ry="117" />
          <ellipse cx="380" cy="230" rx="208" ry="100" />
          <path d="M380 62v34m0 268v34" />
          <path className="sport-route" d="M134 277c-40-66 12-148 105-178" />
          <g className="sport-markers"><circle cx="132" cy="277" r="8" /><circle cx="240" cy="104" r="8" /></g>
        </g>
      );
    case "cycling":
      return (
        <g className="sport-lines">
          <path d="M82 230c0-93 112-161 298-161s298 68 298 161-112 161-298 161S82 323 82 230Z" />
          <path d="M125 230c0-68 95-117 255-117s255 49 255 117-95 117-255 117-255-49-255-117Z" />
          <path className="sport-route" d="M83 232c14-91 124-151 297-151 164 0 278 58 297 147" />
          <g className="sport-markers"><circle cx="170" cy="119" r="8" /><circle cx="380" cy="80" r="8" /><circle cx="579" cy="130" r="8" /></g>
        </g>
      );
    case "archery":
      return (
        <g className="sport-lines">
          {[126, 98, 70, 42, 14].map((ring, index) => (
            <circle key={ring} cx="380" cy="230" r={ring} className={index === 0 ? "sport-target-outer" : ""} />
          ))}
          <path d="M380 73v314m-157-157h314" />
          <circle className="sport-ball" cx="399" cy="218" r="8" />
          <circle className="sport-markers" cx="364" cy="244" r="6" />
          <path className="sport-route" d="M136 230h186" />
          <path d="m310 222 18 8-18 8z" />
        </g>
      );
    case "squash":
      return (
        <g className="sport-lines">
          <path d="M218 54h324v352H218zM218 94h324m-324 230h324M218 164h324" />
          <path d="M218 164h140v160H218m324-160H402v160h140" />
          <path className="sport-route" d="M296 274c29-81 62-88 102-45s76 38 113-49" />
          <circle className="sport-ball" cx="510" cy="181" r="9" />
          <g className="sport-markers"><circle cx="296" cy="274" r="8" /><circle cx="498" cy="270" r="8" /></g>
        </g>
      );
    default:
      return null;
  }
}

export function getSportDiagramKind(sportName: string): DiagramKind | null {
  const normalized = sportName.trim().toLowerCase().replace(/\s+/g, "-");
  const kinds: DiagramKind[] = [
    "football", "basketball", "cricket", "tennis", "badminton", "table-tennis",
    "volleyball", "swimming", "athletics", "cycling", "archery", "squash",
  ];
  return kinds.includes(normalized as DiagramKind) ? normalized as DiagramKind : null;
}

export function SportDiagram({
  sport,
  className = "",
}: {
  sport: Pick<Sport, "sport_id" | "sport_name">;
  className?: string;
}) {
  const kind = getSportDiagramKind(sport.sport_name);
  return (
    <figure className={`sport-diagram ${className}`.trim()} data-sport={kind || "unmapped"}>
      {kind ? (
        <svg viewBox="0 0 760 460" role="img" aria-label={`Illustrative ${sport.sport_name} ${kind === "football" || kind === "basketball" || kind === "volleyball" ? "field" : kind === "swimming" ? "pool" : kind === "athletics" || kind === "cycling" ? "track" : "court"} schematic`}>
          <rect className="sport-diagram-ground" x="24" y="24" width="712" height="412" />
          <SportGeometry kind={kind} />
          <text className="sport-diagram-coordinates" x="40" y="30">SCHEMATIC / NOT TO SCALE</text>
          <text className="sport-diagram-coordinates" x="720" y="425" textAnchor="end">{sport.sport_name.toUpperCase()} / TRAINING SCHEMATIC</text>
        </svg>
      ) : (
        <div className="sport-diagram-unavailable" role="img" aria-label={`No schematic configured for ${sport.sport_name}`}>
          <span>SCHEMATIC PENDING</span>
          <strong>{sport.sport_name}</strong>
        </div>
      )}
      <figcaption>
        {kind === "football"
          ? "Illustrative tactical diagram · not an actual club lineup"
          : "Illustrative sport diagram · not facility layout or performance data"}
      </figcaption>
    </figure>
  );
}
