import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { CatalogueService } from "../../services/catalogueService";
import { successResponse } from "../../utils/helpers";

/** GET /api/shop/products?q=&category=&sort=&page=&perPage=&minPrice=&maxPrice= — public (website and app): the shop's products, paged. */
export const GET = handleErrors(async (request: NextRequest) => successResponse(await CatalogueService.products(request.nextUrl.searchParams)));
