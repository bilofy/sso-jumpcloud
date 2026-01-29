import { NextResponse } from "next/server";

export async function GET(request: Request) {
    console.log("Callback", request.url)
    return NextResponse.redirect("/")
}