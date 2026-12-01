import { handleErrors } from "../../middleware/errorHandler";
import { CatalogueService } from "../../services/catalogueService";
import { successResponse } from "../../utils/helpers";

/** GET /api/shop/categories — public (website and app): the product categories. */
export const GET = handleErrors(async () => successResponse(await CatalogueService.categories()));
