import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageLoading from "@/components/dashboard/PageLoading";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { OWNER_PAGE_COLUMNS, pageIdSchema, type OwnerPageRow } from "@/lib/bio/schemas";
import { parseDocumentLenient } from "@/lib/bio/blocks";
import { DEFAULT_THEME, themeSchema } from "@/lib/bio/theme";
import { hasUnpublishedChanges } from "@/lib/bio/snapshot";
import BioEditor from "@/components/dashboard/bio/editor/BioEditor";

type Props = { params: Promise<{ id: string }> };

// The draft is never cached on the server: the editor must open on the latest version.
export default function EditBioPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Editor {...props} />
    </Suspense>
  );
}

async function Editor({ params }: Props) {
  const { id } = await params;
  if (!pageIdSchema.safeParse(id).success) notFound();

  const user = await getCurrentUser();
  if (!user) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("bio_pages")
    .select(OWNER_PAGE_COLUMNS)
    .eq("id", id)
    .eq("owner", user.id)
    .maybeSingle();
  if (!data) notFound();

  const page = data as OwnerPageRow;
  const theme = themeSchema.safeParse(page.theme);

  return (
    <BioEditor
      key={page.id}
      page={{
        id: page.id,
        username: page.username,
        version: page.version,
        isPublished: page.is_published,
        isSuspended: page.is_suspended,
        hasUnpublishedChanges: page.is_published ? hasUnpublishedChanges(page, page.published) : true,
        displayName: page.display_name,
        bio: page.bio,
        theme: theme.success ? theme.data : DEFAULT_THEME,
        blocks: parseDocumentLenient(page.draft).blocks,
      }}
    />
  );
}
