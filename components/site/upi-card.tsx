import { IndianRupee } from 'lucide-react'
import { CopyButton } from '@/components/copy-button'
import { UPI_ID } from '@/constants/constant'

/** UPI has no page to open, so this one hands over the address. */
export const UpiCard = () => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-[22px] bg-panel p-6 shadow-panel sm:col-span-2">
    <IndianRupee aria-hidden className="size-6" />
    <div className="min-w-0 flex-1 basis-48">
      <p className="font-medium text-[17px]">UPI, in India</p>
      <p className="truncate font-mono text-[14px] text-muted-foreground">
        {UPI_ID}
      </p>
    </div>
    <CopyButton text={UPI_ID} label="Copy UPI ID" size="md" />
  </div>
)
