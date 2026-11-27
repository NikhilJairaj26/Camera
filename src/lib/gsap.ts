"use client";
// Register GSAP plugins + project eases once; components import gsap from here.
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, Flip, CustomEase, useGSAP);
CustomEase.create("lensRing", "0.22, 1, 0.36, 1");
CustomEase.create("shutter", "0.7, 0, 0.3, 1");

export { gsap, ScrollTrigger, Flip, useGSAP };
