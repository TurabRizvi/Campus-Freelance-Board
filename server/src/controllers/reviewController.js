import prisma from '../config/prisma.js'

// ─── SUBMIT REVIEW ────────────────────────────────────────
const submitReview = async (req, res, next) => {
  try {
    const { contract_id, reviewee_id, rating, comment } = req.body
    const reviewer_id = req.user.user_id

    // Check contract exists
    const contract = await prisma.contract.findUnique({
      where: { contract_id: parseInt(contract_id) }
    })
    if (!contract) return res.status(404).json({ error: 'Contract not found.' })

    // Only client and freelancer of this contract can review
    if (contract.client_id !== reviewer_id && contract.freelancer_id !== reviewer_id) {
      return res.status(403).json({ error: 'You are not part of this contract.' })
    }

    // Contract must be completed
    if (contract.status !== 'completed') {
      return res.status(400).json({ error: 'You can only review completed contracts.' })
    }

    // Reviewee must be the other party
    const validReviewee = reviewee_id == contract.client_id || reviewee_id == contract.freelancer_id
    if (!validReviewee || reviewee_id == reviewer_id) {
      return res.status(400).json({ error: 'Invalid reviewee.' })
    }

    // Check already reviewed
    const existing = await prisma.review.findUnique({
      where: { contract_id_reviewer_id: { contract_id: parseInt(contract_id), reviewer_id } }
    })
    if (existing) return res.status(400).json({ error: 'You have already reviewed this contract.' })

    // Validate rating
    const parsedRating = parseFloat(rating)
    if (parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' })
    }

    const review = await prisma.review.create({
      data: {
        contract_id: parseInt(contract_id),
        reviewer_id,
        reviewee_id: parseInt(reviewee_id),
        rating: parsedRating,
        comment: comment || null,
      }
    })

    // Update reputation score
    await updateReputationScore(parseInt(reviewee_id))

    res.status(201).json({ message: 'Review submitted successfully.', review })

  } catch (err) {
    next(err)
  }
}

// ─── GET REVIEWS FOR A USER ───────────────────────────────
const getUserReviews = async (req, res, next) => {
  try {
    const { id } = req.params

    const reviews = await prisma.review.findMany({
      where: { reviewee_id: parseInt(id) },
      include: {
        reviewer: { select: { full_name: true, reg_no: true, role: true } },
        contract: { include: { project: { select: { title: true } } } }
      },
      orderBy: { created_at: 'desc' }
    })

    res.json(reviews)

  } catch (err) {
    next(err)
  }
}

// ─── HELPER: UPDATE REPUTATION SCORE ─────────────────────
const updateReputationScore = async (user_id) => {
  const reviews = await prisma.review.findMany({
    where: { reviewee_id: user_id }
  })

  const completedProjects = await prisma.contract.count({
    where: { freelancer_id: user_id, status: 'completed' }
  })

  const certifications = await prisma.certification.count({
    where: { user_id, status: 'approved' }
  })

  const flags = await prisma.flag.count({
    where: { user_id, is_active: true }
  })

  const total = reviews.length
  const avgRating = total > 0
    ? reviews.reduce((sum, r) => sum + parseFloat(r.rating), 0) / total
    : 0

  // Weighted score formula
  const weighted = (
    avgRating * 40 +
    Math.min(completedProjects * 5, 30) +
    Math.min(certifications * 5, 20) -
    flags * 10
  )

  const weightedScore = Math.max(0, Math.min(100, weighted))

  await prisma.reputationScore.upsert({
    where: { user_id },
    update: {
      avg_rating: avgRating,
      total_reviews: total,
      completed_projects: completedProjects,
      weighted_score: weightedScore,
      last_calculated: new Date(),
    },
    create: {
      user_id,
      avg_rating: avgRating,
      total_reviews: total,
      completed_projects: completedProjects,
      weighted_score: weightedScore,
    }
  })
}

export { submitReview, getUserReviews, updateReputationScore }