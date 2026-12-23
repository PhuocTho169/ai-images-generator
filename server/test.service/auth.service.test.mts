import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import * as authService from "../src/services/auth.service.js"
import * as jwtConfig from "../src/config/jwt.config.js"
import bcrypt from "bcryptjs"

// Mock Prisma in memory 
const mockPrisma = {
  user: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn()
  },
  refreshToken: {
    findUnique: vi.fn(),
    upsert: vi.fn(),
    updateMany: vi.fn()
  }
}

beforeEach(() => {
  vi.resetAllMocks()
  ;(authService as any).prisma = mockPrisma
})

afterEach(() => {
  vi.resetAllMocks()
})

describe("Auth Service", () => {
  const mockUser = {
    id: "user-123",
    username: "testuser",
    email: "test@gmail.com",
    avatar: null,
    settings: {},
    passwordHash: "$2a$10$dummyhash",
  }

  describe("register", () => {
    it("should create user and return tokens when input valid", async () => {
      mockPrisma.user.findFirst.mockResolvedValueOnce(null)
      mockPrisma.user.create.mockResolvedValueOnce({
        ...mockUser,
        passwordHash: "$2a$10$newhash",
      })
      const result = await authService.register(
        "testuser",
        "test@gmail.com",
        "password123"
      )
      expect(result).toHaveProperty("user")
      expect(result).toHaveProperty("accessToken")
      expect(result).toHaveProperty("refreshToken")
      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            username: "testuser",
            email: "test@gmail.com",
            passwordHash: expect.any(String),
          }),
        })
      )
    })

    it("should throw ConflictError when user already exists", async () => {
      mockPrisma.user.findFirst.mockResolvedValueOnce(mockUser)
      await expect(
        authService.register("testuser", "test@gmail.com", "password123")
      ).rejects.toThrow("User with this email or username already exists")
    })

    it("should throw BadRequestError when validation fails", async () => {
      mockPrisma.user.findFirst.mockResolvedValueOnce(null)
      await expect(
        authService.register("a", "b", "short")
      ).rejects.toThrow("Invalid input data")
    })
  })
})