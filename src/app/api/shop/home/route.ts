import { handleErrors } from "../../middleware/errorHandler";
import { CatalogueService } from "../../services/catalogueService";
import { successResponse } from "../../utils/helpers";

/** GET /api/shop/home — public (website and app): the home banner slides, the scrolling notice and the current pop-up announcement. */
export const GET = handleErrors(async () => successResponse(await CatalogueService.home()));
