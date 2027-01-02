'use client'

import { AppWindow, ImagePlus, Printer } from 'lucide-react'
import { Card, ColorField, Row, SliderField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { effectNames } from '@/lib/editor/presets'
import type { Backdrop } from '@/lib/editor/types'
import { useEditor } from '../../context'
import { pickFile } from '../../pick-file'
import { useCommands } from '../../use-commands'
import { EffectFields } from '../effect-fields'
import { ClearSide } from './clear-side'

export function PhotoPicker({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const subject = useEditor((state) => state.design.subject)
  const commands = useCommands()
  return (
    <>
      <Row className={subject ? undefined : 'grid-cols-1'}>
        <Button
          variant="tile"
          className="h-11 rounded-[14px] text-[13px]"
          onClick={() => pickFile((file) => commands.setBackdropImage(file))}
        >
          <ImagePlus /> Upload
        </Button>
        {subject && (
          <Button
            variant="tile"
            className="h-11 rounded-[14px] text-[13px]"
            disabled={backdrop.asset === subject.asset}
            onClick={() => update({ asset: subject.asset })}
          >
            <AppWindow /> {subject.site ? 'Use website' : 'Use picture'}
          </Button>
        )}
      </Row>
      <PictureFields backdrop={backdrop} />
    </>
  )
}

export function PictureFields({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  return (
    <>
      <SliderField
        label="Blur"
        value={backdrop.blur}
        max={60}
        reset={0}
        unit=" px"
        onChange={(blur) => update({ blur }, 'blur')}
      />
      <ClearSide backdrop={backdrop} />
      {backdrop.clear !== 'none' && (
        <ColorField
          label="Fade color"
          value={backdrop.color}
          onChange={(color) => update({ color }, 'color')}
        />
      )}
    </>
  )
}

export function PhotoPrintCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { effect } = backdrop
  return (
    <Card
      folded
      id="photo-print"
      title="Print effect"
      icon={Printer}
      summary={effect.kind === 'none' ? 'Off' : effectNames[effect.kind]}
    >
      <EffectFields
        effect={effect}
        onChange={(next, key) => update({ effect: next }, key)}
      />
    </Card>
  )
}
