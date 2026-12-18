import { AudiencePage, audienceMetadata } from "@/components/templates/AudiencePage";

export const metadata = audienceMetadata("kids");

export default function Page() {
  return <AudiencePage audience="kids" />;
}
