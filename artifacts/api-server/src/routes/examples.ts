import { Router, type IRouter } from "express";

const router: IRouter = Router();

const EXAMPLES = [
  {
    id: "trail-runners",
    title: "Trail running shoes",
    prompt: "Trail running shoes for rugged hiking, size 10, grey and orange",
    category: "Footwear",
  },
  {
    id: "ceramic-mug",
    title: "Handmade ceramic mug",
    prompt: "Handmade matte black ceramic mug, 12oz, minimal Scandinavian style",
    category: "Home",
  },
  {
    id: "leather-wallet",
    title: "Slim leather wallet",
    prompt: "Slim bifold wallet in full-grain cognac leather, RFID blocking",
    category: "Accessories",
  },
  {
    id: "wireless-earbuds",
    title: "Wireless earbuds",
    prompt: "Compact wireless earbuds with charging case, matte white finish",
    category: "Electronics",
  },
  {
    id: "skincare-serum",
    title: "Skincare serum",
    prompt: "Vitamin C brightening serum, 30ml amber glass dropper bottle",
    category: "Beauty",
  },
  {
    id: "yoga-mat",
    title: "Eco yoga mat",
    prompt: "Natural cork yoga mat, 6mm thickness, with carry strap",
    category: "Fitness",
  },
];

router.get("/examples", (_req, res) => {
  res.json(EXAMPLES);
});

export default router;
