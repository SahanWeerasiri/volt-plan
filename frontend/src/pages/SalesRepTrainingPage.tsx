import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { PageHeader } from "../components/layout/PageHeader";
import { CheckCircle2, MessageSquareQuote, Presentation, ShieldCheck, Target, TrendingUp } from "lucide-react";

const modules = [
    {
        title: "Module A: TCO Engine",
        icon: TrendingUp,
        focus: "Explain payback period, IRR, financing summary, and sensitivity assumptions.",
        cue: "Frame the output as a decision aid, not a promise. Show where the assumptions came from and how changing diesel or tariff inputs changes the result.",
        objections: ["What if fuel prices change?", "Why is the break-even month different from the board's expectation?"],
    },
    {
        title: "Module B: Route Simulator",
        icon: Target,
        focus: "Translate feasibility verdicts into route confidence and depot planning actions.",
        cue: "Walk the client through range, elevation, payload, and charging windows. If a route is marginal, explain the operational gap and the next best vehicle or charging option.",
        objections: ["Will this route still work in wet weather?", "What happens if the depot loses power overnight?"],
    },
    {
        title: "Module C: ESG Reporter",
        icon: ShieldCheck,
        focus: "Show the emissions story in language a sustainability lead can reuse.",
        cue: "Point out the report's methodology, scope labels, and data version stamp so the client can trust the numbers in their own reporting cycle.",
        objections: ["Can we use this in our annual ESG report?", "How do you classify the emissions?"],
    },
    {
        title: "Module D: Fleet Matchmaker",
        icon: Presentation,
        focus: "Turn recommendations into a qualified commercial conversation.",
        cue: "Use the recommendation card to anchor the discussion, then move quickly into next steps: fleet fit, financing, and lead capture.",
        objections: ["Why this model over a larger one?", "Can we speak to financing before committing?"],
    },
];

const readinessChecks = [
    "Interpret a sample TCO output and explain why the payback period matters.",
    "Explain the feasibility verdict using route, payload, and charging constraints.",
    "Respond to three common objections without overpromising on assumptions.",
    "Know when to hand off to financing, operations, or admin support.",
];

export const SalesRepTrainingPage = () => {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Sales Rep Training"
                description="A compact enablement guide for turning Volt-Plan outputs into commercial fleet conversations."
            />

            <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                <Card className="overflow-hidden border-primary/20 shadow-soft">
                    <CardHeader className="bg-gradient-to-r from-primary/10 to-transparent">
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <MessageSquareQuote className="h-5 w-5 text-primary" />
                            What this page is for
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Use this as the sales-facing walkthrough for the platform. The goal is to help a rep explain each result clearly, stay aligned with the assumptions behind the calculation, and move the client toward a qualified next step.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border bg-background p-4">
                                <p className="text-xs font-semibold uppercase text-muted-foreground">Training outcome</p>
                                <p className="mt-1 text-sm text-foreground">Rep can read outputs, explain trade-offs, and handle basic objections.</p>
                            </div>
                            <div className="rounded-lg border bg-background p-4">
                                <p className="text-xs font-semibold uppercase text-muted-foreground">Readiness gate</p>
                                <p className="mt-1 text-sm text-foreground">Completion of this guide plus a practical assessment before external launch.</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Badge>Commercial fleet focus</Badge>
                            <Badge variant="secondary">Sales rep view</Badge>
                            <Badge variant="outline">Pre-launch gate</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-soft">
                    <CardHeader>
                        <CardTitle>Practical assessment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                        {readinessChecks.map((check) => (
                            <div key={check} className="flex items-start gap-3 rounded-lg border bg-background p-3">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                                <span>{check}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
                {modules.map((module) => {
                    const Icon = module.icon;
                    return (
                        <Card key={module.title} className="shadow-soft">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Icon className="h-5 w-5 text-primary" />
                                    {module.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-xs font-semibold uppercase text-muted-foreground">What to cover</p>
                                    <p className="text-sm text-foreground">{module.focus}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-semibold uppercase text-muted-foreground">Conversation cue</p>
                                    <p className="text-sm text-muted-foreground">{module.cue}</p>
                                </div>
                                <div className="space-y-2 rounded-lg border bg-background p-4">
                                    <p className="text-xs font-semibold uppercase text-muted-foreground">Typical objections</p>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        {module.objections.map((objection) => (
                                            <li key={objection} className="flex items-start gap-2">
                                                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                                                <span>{objection}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                <Card className="shadow-soft">
                    <CardHeader>
                        <CardTitle>Sales Rep View preview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="rounded-lg border bg-background p-4">
                            <p className="text-sm font-semibold text-foreground">Client session summary</p>
                            <p className="text-xs text-muted-foreground">Company: North Coast Logistics</p>
                            <p className="text-xs text-muted-foreground">Module A result: break-even month 38</p>
                            <p className="text-xs text-muted-foreground">Module B verdict: marginal due to depot charging gap</p>
                        </div>
                        <div className="rounded-lg border border-dashed bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase text-muted-foreground">Rep annotation</p>
                            <p className="mt-1 text-sm text-foreground">
                                "This client's break-even is 38 months, which is near the 36-month industry reference. Keep the focus on route fit and financing terms rather than pushing the payback story alone."
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-soft">
                    <CardHeader>
                        <CardTitle>How to use this page in a call</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                        <p>
                            1. Start with the client's business problem, not the model output.
                        </p>
                        <p>
                            2. Walk them through the relevant module result and explain the assumptions behind it.
                        </p>
                        <p>
                            3. Use the feasibility verdict or payback period as a decision support signal, then move into the next commercial step.
                        </p>
                        <p>
                            4. If the answer is marginal or not feasible, explain the gap and offer the closest viable alternative instead of stopping at the verdict.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};