import { subscribe, unsubscribe } from "@/app/actions";
import { isSubscribed } from "@/lib/subscription";
import { SubmitButton } from "./submit-button";

export async function SubscriptionStatus() {
  if (!(await isSubscribed())) {
    return (
      <form action={subscribe}>
        <SubmitButton pendingLabel="Subscribing…">Subscribe</SubmitButton>
      </form>
    );
  }

  return (
    <form action={unsubscribe} className="flex items-center gap-3">
      <span className="flex items-center gap-1.5 text-sm font-medium">
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 text-green-600">
          <path fill="currentColor" d="M6.2 11.6 2.9 8.3l1.1-1.1 2.2 2.2 5.8-5.8 1.1 1.1z" />
        </svg>
        <span className="max-sm:sr-only">Subscribed</span>
      </span>
      <SubmitButton variant="secondary" pendingLabel="Unsubscribing…">
        Unsubscribe
      </SubmitButton>
    </form>
  );
}
