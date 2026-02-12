import { useState } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Plane, CheckCircle2, Circle, Heart, Sparkles, NotebookPen } from "lucide-react";
import { motion } from "framer-motion";

const initialBucketItems = [
  {
    id: 1,
    title: "Watch a sunset together in Santorini",
    description: "The classic romantic dream. Blue domes and gold skies.",
    location: "Santorini, Greece",
    isCompleted: false,
    icon: Plane
  },
  {
    id: 2,
    title: "Go on a midnight picnic",
    description: "Just us, some snacks, and a million stars in a quiet park.",
    location: "Somewhere quiet",
    isCompleted: true,
    icon: Heart
  },
  {
    id: 3,
    title: "Take a pottery class together",
    description: "Getting messy and making something beautiful (hopefully!).",
    location: "Art Studio",
    isCompleted: false,
    icon: Sparkles
  },
  {
    id: 4,
    title: "Visit the Northern Lights",
    description: "Seeing the sky dance in Iceland or Norway.",
    location: "Iceland/Norway",
    isCompleted: false,
    icon: MapPin
  },
  {
    id: 5,
    title: "Walk through a lavender field in Provence",
    description: "The scent, the purple hues, and holding your hand.",
    location: "Provence, France",
    isCompleted: false,
    icon: MapPin
  },
  {
    id: 6,
    title: "Stay in an overwater bungalow",
    description: "Waking up to the sound of crystal clear water beneath us.",
    location: "Maldives or Bora Bora",
    isCompleted: false,
    icon: Heart
  },
  {
    id: 7,
    title: "Ride a hot air balloon at sunrise",
    description: "Floating over a beautiful landscape as the world wakes up.",
    location: "Cappadocia, Turkey",
    isCompleted: false,
    icon: Sparkles
  },
  {
    id: 8,
    title: "Learn a new dance together",
    description: "Even if we have two left feet, it will be fun to try.",
    location: "Dance Studio",
    isCompleted: false,
    icon: Heart
  },
  {
    id: 9,
    title: "Write a letter to our future selves",
    description: "To be opened on a special anniversary years from now.",
    location: "Home",
    isCompleted: false,
    icon: NotebookPen
  },
  {
    id: 10,
    title: "Stargaze in a Dark Sky Reserve",
    description: "Looking at the constellations and dreaming about our next steps.",
    location: "Tekapo, New Zealand",
    isCompleted: false,
    icon: Sparkles
  }
];

export default function BucketList() {
  const [items] = useState(initialBucketItems);

  return (
    <>
      <Seo 
        title="Bucket List" 
        description="Future adventures and goals for Gloria Neema and me."
        path="/bucket-list"
      />
      
      <div className="space-y-8">
        <SectionHeading
          eyebrow="Our Future Together"
          title="Gloria's Bucket List"
          description="A collection of adventures we've shared and dreams we're yet to chase."
          testId="bucket-list-heading"
        />

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover-elevate h-full border-border/60 bg-card/70 backdrop-blur">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">{item.title}</CardTitle>
                  {item.isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                      <MapPin className="mr-1 h-3 w-3" />
                      {item.location}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="border-dashed border-2 border-border/60 bg-transparent">
          <CardContent className="flex flex-col items-center justify-center p-8 text-center">
            <Sparkles className="h-8 w-8 text-primary/40 mb-2" />
            <p className="text-muted-foreground italic">
              "Every adventure is better because I'm with you, Gloria."
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
