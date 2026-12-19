import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function DELETE(request, { params }) {
  const { id } = await params;
  const { error } = await supabase.from("requests").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}