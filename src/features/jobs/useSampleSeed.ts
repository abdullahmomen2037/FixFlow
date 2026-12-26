import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { seedSampleDataOnce } from "./seed";

/** Seed the sample week once, for a manager or dispatcher, before the screens read records. Each tab runs it
 *  at most once; the seed itself is a no-op when customers already exist. */
export function useSampleSeed(enabled: boolean, who: string): { seeding: boolean } {
  const queryClient = useQueryClient();
  const [seeding, setSeeding] = useState(enabled);
  const started = useRef(false);

  useEffect(() => {
    if (!enabled || started.current) return;
    started.current = true;
    let alive = true;
    (async () => {
      try {
        const seeded = await seedSampleDataOnce(who);
        if (!alive) return;
        if (seeded) {
          await queryClient.invalidateQueries();
        }
      } catch (error) {
        console.error("Seeding sample data failed", error);
      } finally {
        if (alive) setSeeding(false);
      }
    })();
    return () => { alive = false; };
  }, [enabled, who, queryClient]);

  return { seeding: seeding && enabled };
}
