import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { colors } from "@/design/tokens";

export default function DesignSystemPage() {
  return (
    <AppShell>
      <div className="space-y-12 pb-12">
        <section>
          <h1 className="font-serif text-5xl font-bold text-primary mb-4">Design System</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            This page demonstrates the foundational design elements for SahSoeTrip,
            validating colors, typography, motion, and base components.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="font-serif text-3xl font-semibold border-b pb-2">Colors</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ColorSwatch name="Soe Blue" color={colors.primary.soeBlue} hex="#6FAFC4" />
            <ColorSwatch name="Deep Ocean" color={colors.dark.deepOcean} hex="#173B4D" />
            <ColorSwatch name="Ice" color={colors.background.ice} hex="#F3F9FB" border />
            <ColorSwatch name="Soft White" color={colors.background.softWhite} hex="#FAFCFC" border />
            <ColorSwatch name="Blush" color={colors.accent.blush} hex="#D9A6B2" />
            <ColorSwatch name="Soft Sky" color={colors.secondary.softSky} hex="#A9D8E6" />
            <ColorSwatch name="Mist" color={colors.secondary.mist} hex="#DDEFF4" border />
            <ColorSwatch name="Navy Ink" color={colors.dark.navyInk} hex="#20313A" />
            <ColorSwatch name="Warm Sand" color={colors.neutral.warmSand} hex="#E7DCC8" />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-serif text-3xl font-semibold border-b pb-2">Typography</h2>
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Display / Story (Playfair Display)</div>
              <h1 className="font-serif text-6xl font-bold">The quick brown fox</h1>
              <h2 className="font-serif text-4xl font-semibold">Jumps over the lazy dog</h2>
              <h3 className="font-serif text-2xl font-medium">A journey of a thousand miles</h3>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">UI / Data (Inter)</div>
              <p className="font-sans text-base">Body text: The quick brown fox jumps over the lazy dog. It begins with a single step.</p>
              <p className="font-sans text-sm text-muted-foreground">Metadata: 17 / 63 provinces discovered</p>
              <p className="font-sans text-xs font-medium uppercase tracking-wider">Small Label</p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-serif text-3xl font-semibold border-b pb-2">Components</h2>
          
          <div className="space-y-4">
            <h3 className="font-sans font-semibold text-lg">Buttons</h3>
            <div className="flex flex-wrap gap-4">
              <Button>Primary Action</Button>
              <Button variant="secondary">Secondary Action</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-sans font-semibold text-lg">Badges</h3>
            <div className="flex flex-wrap gap-4">
              <Badge>Visited</Badge>
              <Badge variant="secondary">Planning</Badge>
              <Badge variant="outline">Not Visited</Badge>
              <Badge variant="destructive">Alert</Badge>
            </div>
          </div>

          <div className="space-y-4 max-w-sm">
            <h3 className="font-sans font-semibold text-lg">Inputs</h3>
            <div className="space-y-2">
              <Input type="text" placeholder="Enter destination..." />
              <Input type="email" placeholder="Email address..." disabled />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-sans font-semibold text-lg">Cards (Editorial & Utility)</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="rounded-2xl border-none shadow-md overflow-hidden bg-card">
                <div className="h-48 bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Image Placeholder</span>
                </div>
                <CardHeader>
                  <CardTitle className="font-serif text-2xl">Hội An</CardTitle>
                  <CardDescription>Quảng Nam Province</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">A well-preserved example of a Southeast Asian trading port dating from the 15th to the 19th century.</p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">View Memories</Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-sans text-lg">Trip Checklist</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="text-sm">Book flights</span>
                    <Badge variant="secondary">Done</Badge>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="text-sm">Reserve hotel</span>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ColorSwatch({ name, color, hex, border }: { name: string, color: string, hex: string, border?: boolean }) {
  return (
    <div className="flex flex-col space-y-2">
      <div 
        className={`h-24 w-full rounded-xl ${border ? 'border border-border' : ''}`}
        style={{ backgroundColor: color }}
      />
      <div>
        <div className="font-medium text-sm">{name}</div>
        <div className="text-xs text-muted-foreground uppercase">{hex}</div>
      </div>
    </div>
  );
}
