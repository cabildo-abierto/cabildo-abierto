import {topicMetadataUrl} from "@/lib/topic-metadata-url";
import {redirect} from "next/navigation";

export default async function TopicTitleEditPage({params}: {params: Promise<{id: string; editId: string}>}) {
    const {id, editId} = await params;
    redirect(topicMetadataUrl(id, editId));
}
