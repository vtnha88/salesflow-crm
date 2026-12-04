/**
 * UI Component Examples for Components Showcase
 * Provides reusable component examples for Accordion, Card, Icons, Tabs, and CSS utilities
 */

import React, { useState } from "react";
import {
  ChevronDown,
  AlertCircle,
  CheckCircle,
  Heart,
  Star,
  Zap,
  Code,
  Palette,
  Settings,
  Bell,
  Mail,
  Plus,
  Trash2,
  Download,
  Info,
  Clock,
  User,
  Lock,
  Eye,
  EyeOff,
  Search,
  Menu,
  X,
  Home,
  Briefcase,
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
} from "lucide-react";
import { Card, CardHeader, CardContent, CardFooter } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/primitives";
import { cn } from "@/shared/utils/cn";

/* ========== ACCORDION COMPONENT ========== */

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => setOpenId(openId === item.id ? null : item.id)}
            className="w-full flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              {item.icon && <div className="text-primary">{item.icon}</div>}
              <span className="font-medium text-foreground">{item.title}</span>
            </div>
            <ChevronDown
              className={cn("size-5 text-muted-foreground transition-transform", openId === item.id && "rotate-180")}
            />
          </button>
          {openId === item.id && (
            <div className="px-4 py-3 bg-muted/20 border-t border-border text-sm text-foreground">
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ========== CARD EXAMPLES ========== */

export function CardExamples() {
  return (
    <div className="space-y-6">
      {/* Basic Card */}
      <Card>
        <CardHeader title="Basic Card" description="Simple card with title and description" />
        <CardContent>
          <p className="text-sm text-muted-foreground">This is a basic card component with header and content sections.</p>
        </CardContent>
      </Card>

      {/* Card with Action */}
      <Card>
        <CardHeader
          title="Card with Action"
          description="Card with action button in header"
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="secondary">Edit</Button>
              <Button size="sm" variant="ghost">×</Button>
            </div>
          }
        />
        <CardContent>
          <p className="text-sm text-muted-foreground">Cards can have action buttons displayed in the header on the right side.</p>
        </CardContent>
      </Card>

      {/* Card with Footer */}
      <Card>
        <CardHeader title="Card with Footer" description="Card with footer section" />
        <CardContent>
          <p className="text-sm text-muted-foreground">This card includes a footer with actions.</p>
        </CardContent>
        <CardFooter>
          <div className="flex gap-2">
            <Button size="sm">Save</Button>
            <Button size="sm" variant="secondary">Cancel</Button>
          </div>
        </CardFooter>
      </Card>

      {/* Card Grid */}
      <div>
        <h4 className="text-sm font-medium mb-3">Card Grid</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Stat Card 1" />
            <CardContent>
              <div className="text-3xl font-bold text-primary">$12,500</div>
              <p className="text-xs text-muted-foreground mt-1">Monthly revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Stat Card 2" />
            <CardContent>
              <div className="text-3xl font-bold text-primary">847</div>
              <p className="text-xs text-muted-foreground mt-1">Active users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Stat Card 3" />
            <CardContent>
              <div className="text-3xl font-bold text-primary">94.2%</div>
              <p className="text-xs text-muted-foreground mt-1">Conversion rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Stat Card 4" />
            <CardContent>
              <div className="text-3xl font-bold text-primary">1.2K</div>
              <p className="text-xs text-muted-foreground mt-1">Total deals</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ========== ICON EXAMPLES ========== */

export function IconExamples() {
  const iconCategories = [
    {
      title: "Alert & Status",
      icons: [
        { Component: AlertCircle, name: "AlertCircle" },
        { Component: CheckCircle, name: "CheckCircle" },
        { Component: Info, name: "Info" },
      ],
    },
    {
      title: "Actions",
      icons: [
        { Component: Plus, name: "Plus" },
        { Component: Trash2, name: "Trash2" },
        { Component: Download, name: "Download" },
        { Component: Settings, name: "Settings" },
        { Component: Bell, name: "Bell" },
        { Component: Mail, name: "Mail" },
      ],
    },
    {
      title: "Navigation",
      icons: [
        { Component: ChevronDown, name: "ChevronDown" },
        { Component: Menu, name: "Menu" },
        { Component: X, name: "X" },
        { Component: Home, name: "Home" },
      ],
    },
    {
      title: "Business",
      icons: [
        { Component: Briefcase, name: "Briefcase" },
        { Component: TrendingUp, name: "TrendingUp" },
        { Component: BarChart3, name: "BarChart3" },
        { Component: PieChartIcon, name: "PieChart" },
        { Component: LineChartIcon, name: "LineChart" },
      ],
    },
    {
      title: "User & Security",
      icons: [
        { Component: User, name: "User" },
        { Component: Lock, name: "Lock" },
        { Component: Eye, name: "Eye" },
        { Component: EyeOff, name: "EyeOff" },
      ],
    },
    {
      title: "Utility",
      icons: [
        { Component: Heart, name: "Heart" },
        { Component: Star, name: "Star" },
        { Component: Zap, name: "Zap" },
        { Component: Code, name: "Code" },
        { Component: Palette, name: "Palette" },
        { Component: Clock, name: "Clock" },
        { Component: Search, name: "Search" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {iconCategories.map((category) => (
        <div key={category.title}>
          <h4 className="text-sm font-medium mb-3">{category.title}</h4>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {category.icons.map(({ Component, name }) => (
              <div
                key={name}
                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
              >
                <Component className="size-6 text-primary" />
                <span className="text-xs text-center text-muted-foreground">{name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Icon Sizes */}
      <div>
        <h4 className="text-sm font-medium mb-3">Icon Sizes</h4>
        <div className="flex items-center gap-6 p-4 bg-muted/20 rounded-lg">
          <div className="flex flex-col items-center gap-2">
            <Star className="size-4 text-primary" />
            <span className="text-xs text-muted-foreground">size-4</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Star className="size-5 text-primary" />
            <span className="text-xs text-muted-foreground">size-5</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Star className="size-6 text-primary" />
            <span className="text-xs text-muted-foreground">size-6</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Star className="size-8 text-primary" />
            <span className="text-xs text-muted-foreground">size-8</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Star className="size-10 text-primary" />
            <span className="text-xs text-muted-foreground">size-10</span>
          </div>
        </div>
      </div>

      {/* Icon Colors */}
      <div>
        <h4 className="text-sm font-medium mb-3">Icon Colors</h4>
        <div className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg flex-wrap">
          <div className="flex flex-col items-center gap-2">
            <Zap className="size-6 text-primary" />
            <span className="text-xs text-muted-foreground">primary</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="size-6 text-success" />
            <span className="text-xs text-muted-foreground">success</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="size-6 text-warning" />
            <span className="text-xs text-muted-foreground">warning</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="size-6 text-danger" />
            <span className="text-xs text-muted-foreground">danger</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="size-6 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">muted</span>
          </div>
        </div>
      </div>

      {/* Icon with Text */}
      <div>
        <h4 className="text-sm font-medium mb-3">Icons with Text</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-2">
            <CheckCircle className="size-5 text-success" />
            <span>Success message</span>
          </div>
          <div className="flex items-center gap-2 p-2">
            <AlertCircle className="size-5 text-warning" />
            <span>Warning message</span>
          </div>
          <div className="flex items-center gap-2 p-2">
            <Info className="size-5 text-primary" />
            <span>Info message</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========== TABS EXAMPLES ========== */

export function TabsExamples() {
  return (
    <div className="space-y-6">
      {/* Pill Tabs (Default) */}
      <div>
        <h4 className="text-sm font-medium mb-3">Pill Tabs (Default)</h4>
        <Tabs defaultValue="tab1">
          <TabsList variant="pill">
            <TabsTrigger value="tab1">Profile</TabsTrigger>
            <TabsTrigger value="tab2">Settings</TabsTrigger>
            <TabsTrigger value="tab3">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1" className="pt-4">
            <div className="text-sm text-muted-foreground">Profile tab content goes here</div>
          </TabsContent>
          <TabsContent value="tab2" className="pt-4">
            <div className="text-sm text-muted-foreground">Settings tab content goes here</div>
          </TabsContent>
          <TabsContent value="tab3" className="pt-4">
            <div className="text-sm text-muted-foreground">Activity tab content goes here</div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Line Tabs */}
      <div>
        <h4 className="text-sm font-medium mb-3">Line Tabs</h4>
        <Tabs defaultValue="overview">
          <TabsList variant="line">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-4">
            <div className="text-sm text-muted-foreground">Overview content</div>
          </TabsContent>
          <TabsContent value="analytics" className="pt-4">
            <div className="text-sm text-muted-foreground">Analytics content</div>
          </TabsContent>
          <TabsContent value="reports" className="pt-4">
            <div className="text-sm text-muted-foreground">Reports content</div>
          </TabsContent>
          <TabsContent value="settings" className="pt-4">
            <div className="text-sm text-muted-foreground">Settings content</div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Tabs with Icons */}
      <div>
        <h4 className="text-sm font-medium mb-3">Tabs with Icons</h4>
        <Tabs defaultValue="home">
          <TabsList variant="pill">
            <TabsTrigger value="home">
              <Home className="size-4" />
              Home
            </TabsTrigger>
            <TabsTrigger value="briefcase">
              <Briefcase className="size-4" />
              Business
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="size-4" />
              Analytics
            </TabsTrigger>
          </TabsList>
          <TabsContent value="home" className="pt-4">
            <div className="text-sm text-muted-foreground">Home dashboard</div>
          </TabsContent>
          <TabsContent value="briefcase" className="pt-4">
            <div className="text-sm text-muted-foreground">Business tools</div>
          </TabsContent>
          <TabsContent value="analytics" className="pt-4">
            <div className="text-sm text-muted-foreground">Analytics dashboard</div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Disabled Tab */}
      <div>
        <h4 className="text-sm font-medium mb-3">Disabled Tab Example</h4>
        <Tabs defaultValue="enabled1">
          <TabsList variant="pill">
            <TabsTrigger value="enabled1">Enabled</TabsTrigger>
            <TabsTrigger value="disabled" disabled>
              Disabled
            </TabsTrigger>
            <TabsTrigger value="enabled2">Enabled</TabsTrigger>
          </TabsList>
          <TabsContent value="enabled1" className="pt-4">
            <div className="text-sm text-muted-foreground">First enabled tab</div>
          </TabsContent>
          <TabsContent value="enabled2" className="pt-4">
            <div className="text-sm text-muted-foreground">Second enabled tab</div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ========== CSS UTILITIES EXAMPLES ========== */

export function CSSUtilitiesExamples() {
  return (
    <div className="space-y-6">
      {/* Colors */}
      <div>
        <h4 className="text-sm font-medium mb-3">Text Colors</h4>
        <div className="space-y-2">
          <div className="text-foreground">text-foreground (Primary text)</div>
          <div className="text-muted-foreground">text-muted-foreground (Muted text)</div>
          <div className="text-primary">text-primary (Primary accent)</div>
          <div className="text-success">text-success (Success state)</div>
          <div className="text-warning">text-warning (Warning state)</div>
          <div className="text-danger">text-danger (Danger/Error state)</div>
        </div>
      </div>

      {/* Background Colors */}
      <div>
        <h4 className="text-sm font-medium mb-3">Background Colors</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="bg-background border border-border p-4 rounded text-center text-sm">bg-background</div>
          <div className="bg-surface border border-border p-4 rounded text-center text-sm">bg-surface</div>
          <div className="bg-muted p-4 rounded text-center text-sm">bg-muted</div>
          <div className="bg-muted/20 border border-border p-4 rounded text-center text-sm">bg-muted/20</div>
          <div className="bg-primary/10 border border-border p-4 rounded text-center text-sm text-primary">bg-primary/10</div>
          <div className="bg-primary p-4 rounded text-center text-sm text-background">bg-primary</div>
        </div>
      </div>

      {/* Borders */}
      <div>
        <h4 className="text-sm font-medium mb-3">Border Styles</h4>
        <div className="space-y-3">
          <div className="border border-border p-3 rounded">border border-border</div>
          <div className="border-t border-border p-3">border-t border-border</div>
          <div className="border-b border-border p-3">border-b border-border</div>
          <div className="border-l-4 border-primary p-3">border-l-4 border-primary</div>
        </div>
      </div>

      {/* Shadows */}
      <div>
        <h4 className="text-sm font-medium mb-3">Shadow Utilities</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-background shadow-xs p-4 rounded">shadow-xs</div>
          <div className="bg-background shadow-card p-4 rounded">shadow-card</div>
          <div className="bg-background shadow-pop p-4 rounded">shadow-pop</div>
        </div>
      </div>

      {/* Spacing */}
      <div>
        <h4 className="text-sm font-medium mb-3">Spacing Utilities</h4>
        <div className="space-y-3">
          <div>
            <div className="text-xs text-muted-foreground mb-2">Padding Examples</div>
            <div className="space-y-2">
              <div className="bg-muted/20 p-2 rounded text-sm">p-2</div>
              <div className="bg-muted/20 p-4 rounded text-sm">p-4</div>
              <div className="bg-muted/20 p-6 rounded text-sm">p-6</div>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-2">Gap Examples</div>
            <div className="flex gap-4">
              <div className="bg-primary/10 px-3 py-2 rounded text-sm">gap-4</div>
              <div className="bg-primary/10 px-3 py-2 rounded text-sm">gap-4</div>
            </div>
          </div>
        </div>
      </div>

      {/* Typography */}
      <div>
        <h4 className="text-sm font-medium mb-3">Typography Utilities</h4>
        <div className="space-y-3">
          <div className="text-heading-1">text-heading-1 - Main page title</div>
          <div className="text-heading-2">text-heading-2 - Section title</div>
          <div className="text-heading-3">text-heading-3 - Subsection</div>
          <div className="text-section-title">text-section-title - Card header</div>
          <div className="text-body">text-body - Body text</div>
          <div className="text-caption">text-caption - Captions and small text</div>
          <div className="text-code">text-code - Code snippets</div>
        </div>
      </div>

      {/* Responsive Utilities */}
      <div>
        <h4 className="text-sm font-medium mb-3">Responsive Utilities</h4>
        <div className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-muted/20 p-3 rounded text-sm">grid-cols-1</div>
            <div className="bg-muted/20 p-3 rounded text-sm">md:grid-cols-2</div>
            <div className="bg-muted/20 p-3 rounded text-sm">lg:grid-cols-4</div>
            <div className="bg-muted/20 p-3 rounded text-sm">Item 4</div>
          </div>
        </div>
      </div>

      {/* Utility Classes Reference */}
      <Card>
        <CardHeader title="Common Utility Classes" description="Quick reference for frequently used utilities" />
        <CardContent>
          <div className="text-sm space-y-2">
            <div><code className="bg-muted px-2 py-1 rounded">rounded</code> - Medium border radius (8px)</div>
            <div><code className="bg-muted px-2 py-1 rounded">rounded-lg</code> - Large border radius (12px)</div>
            <div><code className="bg-muted px-2 py-1 rounded">rounded-xl</code> - Extra large border radius (16px)</div>
            <div><code className="bg-muted px-2 py-1 rounded">transition-colors</code> - Smooth color transitions</div>
            <div><code className="bg-muted px-2 py-1 rounded">hover:bg-muted</code> - Hover background effect</div>
            <div><code className="bg-muted px-2 py-1 rounded">focus-visible:ring-2</code> - Focus ring for accessibility</div>
            <div><code className="bg-muted px-2 py-1 rounded">disabled:opacity-50</code> - Disabled state styling</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
