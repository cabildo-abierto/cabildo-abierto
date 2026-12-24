import {cn} from "@/lib/utils";

const voteTone = {
    accept: "text-green-600/55 dark:text-green-300/50",
    reject: "text-red-500/55 dark:text-red-300/50",
};

export const voteIndicator = {
    accept: cn("bg-current", voteTone.accept),
    reject: cn("bg-current", voteTone.reject),
};

export const voteButton = {
    accept: cn(voteTone.accept, "hover:bg-green-600/10 hover:text-green-600 dark:hover:bg-green-300/10 dark:hover:text-green-300 aria-pressed:bg-green-600/15 dark:aria-pressed:bg-green-300/15"),
    reject: cn(voteTone.reject, "hover:bg-red-500/10 hover:text-red-500 dark:hover:bg-red-300/10 dark:hover:text-red-300 aria-pressed:bg-red-500/15 dark:aria-pressed:bg-red-300/15"),
};
