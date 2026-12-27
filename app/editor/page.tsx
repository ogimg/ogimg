import { redirect } from 'next/navigation'

/** The editor is still cooking. Until it is served, its links open the news. */
export default function EditorPage() {
  redirect('/')
}
