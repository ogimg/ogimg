/** The check that a zip keeps for every file, to notice damage. */
function checksum(bytes: Uint8Array) {
  let sum = ~0
  for (const byte of bytes) {
    sum ^= byte
    for (let bit = 0; bit < 8; bit++)
      sum = (sum >>> 1) ^ (sum & 1 && 0xedb88320)
  }
  return ~sum >>> 0
}

/** 1 January 2027. The same files then always give the same zip. */
const day = ((2027 - 1980) << 9) | (1 << 5) | 1

/** Puts files in one zip, as they are. Pictures do not get smaller anyway. */
export function zip(files: { name: string; bytes: Uint8Array }[]) {
  const bodies: Uint8Array[] = []
  const index: Uint8Array[] = []
  let offset = 0
  for (const { name, bytes } of files) {
    const label = Buffer.from(name)
    // What the header in front of a file and its line in the index share.
    const facts = Buffer.alloc(26)
    facts.writeUInt16LE(20, 0)
    facts.writeUInt16LE(day, 8)
    facts.writeUInt32LE(checksum(bytes), 10)
    facts.writeUInt32LE(bytes.length, 14)
    facts.writeUInt32LE(bytes.length, 18)
    facts.writeUInt16LE(label.length, 22)
    bodies.push(Buffer.from('PK\x03\x04'), facts, label, bytes)
    const place = Buffer.alloc(14)
    place.writeUInt32LE(offset, 10)
    index.push(Buffer.from('PK\x01\x02\x14\x00'), facts, place, label)
    offset += 30 + label.length + bytes.length
  }
  const list = Buffer.concat(index)
  const end = Buffer.alloc(22)
  end.write('PK\x05\x06', 'latin1')
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(list.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...bodies, list, end])
}
