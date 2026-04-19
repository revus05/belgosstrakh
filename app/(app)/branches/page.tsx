import { prisma } from "@/lib/prisma";
import { Phone, MapPin } from "lucide-react";
import type { BranchMapData } from "@/components/branch-map";
import { BranchMapWrapper } from "@/components/branch-map-wrapper";

export const metadata = { title: "Отделения — Белгосстрах" };

export default async function BranchesPage() {
  const rawBranches = await prisma.branch.findMany({
    orderBy: [{ isMain: "desc" }, { city: "asc" }, { name: "asc" }],
  });

  const branches: BranchMapData[] = rawBranches.map((b) => ({
    id: b.id,
    name: b.name,
    address: b.address,
    city: b.city,
    phone: b.phone,
    lat: b.lat,
    lng: b.lng,
    isMain: b.isMain,
  }));

  // Group by city
  const byCity = branches.reduce<Record<string, BranchMapData[]>>((acc, b) => {
    (acc[b.city] ??= []).push(b);
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-screen">
      <div className="px-4 pt-6 pb-2 shrink-0">
        <h1 className="text-2xl font-bold">Отделения</h1>
        <p className="text-muted-foreground text-sm">{branches.length} отделений по Беларуси</p>
      </div>

      {/* Map */}
      <div className="mx-4 rounded-2xl overflow-hidden border border-border shrink-0" style={{ height: 240 }}>
        <BranchMapWrapper branches={branches} />
      </div>

      {/* Branch list */}
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-4">
        {Object.entries(byCity).map(([city, cityBranches]) => (
          <div key={city} className="mb-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {city}
            </h2>
            <div className="flex flex-col gap-2">
              {cityBranches.map((branch) => (
                <div
                  key={branch.id}
                  className="bg-card border border-border rounded-xl p-3.5"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-sm leading-tight">
                        {branch.name}
                        {branch.isMain && (
                          <span className="ml-1.5 text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                            Главный
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{branch.address}</p>
                    </div>
                  </div>
                  {(branch.phone) && (
                    <div className="flex flex-col gap-1 pl-6">
                      {branch.phone && (
                        <a
                          href={`tel:${branch.phone.replace(/\D/g, "")}`}
                          className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {branch.phone}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
