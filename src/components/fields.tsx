import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GENRES } from "@/lib/offers";

type InputProps = React.ComponentProps<"input"> & { label: string; hint?: string; name: string };

export function Field({ label, hint, name, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} className="h-11" {...props} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Area({ label, name, ...props }: React.ComponentProps<"textarea"> & { label: string; name: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Textarea id={name} name={name} {...props} />
    </div>
  );
}

export function GenreSelect() {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="genre">Genre</Label>
      <select id="genre" name="genre" required className="h-11 w-full rounded-md border bg-background px-3 text-sm">
        {GENRES.map((g) => <option key={g}>{g}</option>)}
      </select>
    </div>
  );
}

export function Check({ name, children, value }: { name: string; children: React.ReactNode; value?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" name={name} value={value} className="mt-0.5 size-5 accent-primary" />
      <span>{children}</span>
    </label>
  );
}
