import { createRequest } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Area, Field, GenreSelect } from "@/components/fields";
import { VoiceRecorder } from "@/components/voice-recorder";
import { requireUser } from "@/lib/session";

export default async function Page() {
  await requireUser("/demandes/nouvelle");
  return (
    <div className="space-y-5 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Une idée en tête ?</h1>
        <p className="text-sm text-text-2">Fredonne-la et décris l&apos;ambiance : des arrangeurs te proposent une prod sur mesure.</p>
      </div>
      <ActionForm action={createRequest} submit="Publier mon idée">
        <VoiceRecorder />
        <Field label="Titre" name="title" required maxLength={80} />
        <Area label="Ton idée (ambiance, référence, paroles)" name="description" required maxLength={1000} />
        <GenreSelect />
        <Field label="Budget en FCFA (facultatif)" name="budget" type="number" min={0} />
      </ActionForm>
    </div>
  );
}
