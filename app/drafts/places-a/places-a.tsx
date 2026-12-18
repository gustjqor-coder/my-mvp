"use client";

// /places 시안 A — 종류 칩으로 거르는 층별 목록
// 위에 "전체·매장·엘리베이터·에스컬레이터·화장실·주차" 칩, 아래에 층별 한 줄 목록. 줄 오른쪽 배지가 종류예요.
import { useState } from "react";
import { Chip, EmptyState, InfoDate, Row, Section } from "@/components/ui";
import { KIND_LABEL, type Kind, type MallData } from "../places-data";

const FILTERS: (Kind | "all")[] = ["all", "store", "elevator", "escalator", "toilet", "parking"];

export function PlacesA({ mall }: { mall: MallData }) {
  const [filter, setFilter] = useState<Kind | "all">("all");

  const floors = mall.floors
    .map((f) => ({
      floor: f.floor,
      rows: f.zones.flatMap((z) =>
        z.places.filter((p) => filter === "all" || p.kind === filter).map((p) => ({ ...p, zone: z.name })),
      ),
    }))
    .filter((f) => f.rows.length > 0);

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="장소 종류">
        {FILTERS.map((k) => (
          <Chip key={k} role="radio" aria-checked={filter === k} selected={filter === k} onClick={() => setFilter(k)}>
            {k === "all" ? `전체 ${mall.count}` : KIND_LABEL[k]}
          </Chip>
        ))}
      </div>

      {floors.length === 0 ? (
        <EmptyState message="이 종류의 장소가 아직 없어요." />
      ) : (
        floors.map((f) => (
          <Section key={f.floor} title={`${f.floor} · ${f.rows.length}곳`}>
            <ul className="grid gap-4">
              {f.rows.map((p) => (
                <Row
                  key={p.id}
                  title={p.name}
                  sub={`${f.floor} ${p.zone}`}
                  end={
                    <span className="shrink-0 rounded-badge bg-white px-3 py-1 text-[14px] font-semibold text-sub">
                      {KIND_LABEL[p.kind]}
                    </span>
                  }
                />
              ))}
            </ul>
          </Section>
        ))
      )}

      <InfoDate date={mall.latest} />
    </div>
  );
}
