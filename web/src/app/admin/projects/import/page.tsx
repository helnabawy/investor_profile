import { getAdmin } from "@/lib/admin/context";
import { PageTitle } from "@/components/admin/ui";
import { adminT } from "@/lib/i18n/admin-server";
import { ImportForm } from "./import-form";

export default async function ImportProjectsPage() {
  await getAdmin();
  const im = (await adminT()).t.importer;
  return (
    <div className="flex max-w-[1000px] flex-col gap-2">
      <PageTitle title={im.title} subtitle={im.subtitle} />
      <ImportForm />
    </div>
  );
}
