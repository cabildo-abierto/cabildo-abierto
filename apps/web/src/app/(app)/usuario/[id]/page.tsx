import {UserProfileView} from "@/components/user-profile-view";
export default async function UserPage({params}: {params: Promise<{id: string}>}) {
    const {id} = await params;
    return <UserProfileView id={id}/>;
}
