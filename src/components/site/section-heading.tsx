"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { ReactNode } from "react";

export function SectionHeading({
  kicker,
  title,
  description,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className="mb-10"
    >
      <Badge
        variant="outline"
        className="mb-4 border-primary/40 font-label text-[10px] uppercase tracking-widest text-primary"
      >
        {kicker}
      </Badge>
      <h2 className="max-w-3xl text-2xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
      {children}
    </motion.div>
  );
}
