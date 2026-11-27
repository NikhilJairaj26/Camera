"use client";
import { useParams } from "next/navigation";
import { ProductEditor } from "./Products";

/** Reads the id on the client so products created in the demo (not in the seed) open too. */
export function ProductEditorRoute() {
  const { id } = useParams<{ id: string }>();
  return <ProductEditor key={id} id={id} />;
}
