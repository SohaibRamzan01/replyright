import { handleRun } from "@/lib/lab/api";
import { generateJson } from "@/lib/lab/gemini";
import { aiOutput, reviewInput, reviewOutput } from "@/lib/reviews/schema";
import { reviewSystem, reviewPrompt } from "@/lib/reviews/prompts";
import { prepareOutput } from "@/lib/reviews/rules";
export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleRun({
    req,
    input: reviewInput,
    maxBytes: 32_000,

    run: async (input, timer) => {
      await timer.step("fetched", `Fetched ${input.reviews.length} reviews`, async () => undefined);

      const response = await timer.step("sentiment", "Read sentiment", () =>
        generateJson({
          schema: aiOutput,
          system: reviewSystem,
          prompt: reviewPrompt(input),
        }),
      );

      const analysis = await timer.step("topics", "Tag topics", async () =>
        aiOutput.parse(response.data),
      );
      await timer.step("drafts", "Draft replies", async () => undefined);

      return timer.step("rules", "Hold the risky ones", async () =>
        reviewOutput.parse(prepareOutput(input, analysis.reviews)),
      );
    },
  });
}
