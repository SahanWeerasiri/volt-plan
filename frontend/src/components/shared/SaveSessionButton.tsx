// Calls POST /api/v1/sessions, shows saved confirmation
export {};
import { Button } from "../ui/Button";
import { Save } from "lucide-react";

type SaveSessionButtonProps = {
	onClick?: () => void;
};

export const SaveSessionButton = ({ onClick }: SaveSessionButtonProps) => (
	<Button variant="secondary" className="gap-2" onClick={onClick}>
		<Save className="h-4 w-4" />
		Save Session
	</Button>
);
