import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const models = [
  {
    slug: "flux1-dev-fp8",
    name: "FLUX.1 Dev FP8",
    architecture: "FLUX",
    description: "Next-generation text-to-image model with unprecedented quality",
    modelType: "checkpoint",
    checkpointFilename: "flux1-dev-fp8.safetensors",
  },
  {
    slug: "dreamshaper-8",
    name: "DreamShaper 8",
    architecture: "SD15",
    description: "Versatile model for photorealistic and artistic images",
    modelType: "checkpoint",
    checkpointFilename: "dreamshaper_8.safetensors",
  },
  {
    slug: "counterfeit-v2-5",
    name: "Counterfeit v2.5",
    architecture: "SD15",
    description: "Specialized for anime and creative artwork",
    modelType: "checkpoint",
    checkpointFilename: "counterfeit-v2.5.safetensors",
  },
  {
    slug: "realistic-vision-v5",
    name: "Realistic Vision v5",
    architecture: "SD15",
    description: "Photorealistic model for lifelike images",
    modelType: "checkpoint",
    checkpointFilename: "realistic-vision-v5.safetensors",
  },
  {
    slug: "epicrealism-natural",
    name: "EpicRealism Natural",
    architecture: "SD15",
    description: "Natural and organic artistic styles",
    modelType: "checkpoint",
    checkpointFilename: "epicrealism_naturalSinRC1VAE.safetensors",
  },
  {
    slug: "a-zovya-rpg-v4",
    name: "A-Zovya RPG v4",
    architecture: "SD15",
    description: "RPG and fantasy artwork style",
    modelType: "checkpoint",
    checkpointFilename: "a-zovya-rpg-v4-vae.safetensors",
  },
]

const themes = [
  {
    slug: "anime",
    name: "Anime",
    description: "Japanese anime-inspired artwork and manga illustrations",
    previewImage: "https://lh3.googleusercontent.com/aida/anime-theme",
    defaultModelSlug: "counterfeit-v2-5",
  },
  {
    slug: "cinematic",
    name: "Cinematic",
    description: "Cinematic compositions and dramatic lighting",
    previewImage: "https://lh3.googleusercontent.com/aida/cinematic-theme",
    defaultModelSlug: "flux1-dev-fp8",
  },
  {
    slug: "realistic",
    name: "Realistic",
    description: "Realistic daily-life photography",
    previewImage: "https://lh3.googleusercontent.com/aida/realistic-theme",
    defaultModelSlug: "realistic-vision-v5",
  },
  {
    slug: "fantasy",
    name: "Fantasy",
    description: "Fantasy environments and magical creatures",
    previewImage: "https://lh3.googleusercontent.com/aida/fantasy-theme",
    defaultModelSlug: "a-zovya-rpg-v4",
  },
  {
    slug: "digital-art",
    name: "Digital Art",
    description: "Concept art and digital illustrations",
    previewImage: "https://lh3.googleusercontent.com/aida/digital-art-theme",
    defaultModelSlug: "dreamshaper-8",
  },
]

const seed = async () => {
  for (const model of models) {
    await prisma.aiModel.upsert({
      where: { slug: model.slug },
      update: {
        name: model.name,
        architecture: model.architecture,
        description: model.description,
        modelType: model.modelType,
        checkpointFilename: model.checkpointFilename,
        isActive: true,
      },
      create: model,
    })
  }

  for (const theme of themes) {
    const { defaultModelSlug, ...themeData } = theme
    const model = await prisma.aiModel.findUnique({
      where: { slug: defaultModelSlug },
    })

    await prisma.theme.upsert({
      where: { slug: theme.slug },
      update: {
        name: theme.name,
        description: theme.description,
        defaultModelId: model?.id || null,
        isActive: true,
      },
      create: {
        ...themeData,
        defaultModelId: model?.id || null,
      },
    })
  }

  console.log("Seed completed: 6 models, 5 themes")
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
