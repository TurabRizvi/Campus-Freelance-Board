import prisma from '../config/prisma.js'

const generateIndustryRegNo = async () => {
  const sequence = await prisma.industryRegSequence.findFirst()

  if (!sequence) {
    await prisma.industryRegSequence.create({
      data: { last_number: 1, prefix: 'IND' }
    })
    return 'IND-0001'
  }

  const updated = await prisma.industryRegSequence.update({
    where: { seq_id: sequence.seq_id },
    data: { last_number: sequence.last_number + 1 }
  })

  return `${updated.prefix}-${String(updated.last_number).padStart(4, '0')}`
}

export { generateIndustryRegNo }