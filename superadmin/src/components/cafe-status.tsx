import { Badge } from "@/components/ui/badge";

export function CafeStatus({ suspended }: { suspended: boolean }) {
  return suspended ? (
    <Badge className="bg-[#FBEEDD] text-[#8A440A]">Suspendu</Badge>
  ) : (
    <Badge className="bg-[#E3F1EC] text-primary">Actif</Badge>
  );
}
