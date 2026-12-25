"use client";
import { Habre } from "@/components/art/Animals";
export default function ErrorPage() {
  return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><Habre className="mx-auto w-44" /><h1 className="my-5 text-2xl">केही गडबड भयो। फेरि प्रयास गर।<br />Something went wrong. Please try again.</h1><button type="button" className="btn-main" onClick={() => location.reload()}>फेरि प्रयास · Try again</button></div></main>;
}
