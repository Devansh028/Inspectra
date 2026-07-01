import { DashboardService } from '../services/DashboardService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const dashboardService = new DashboardService();

export const dashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardData(req.workspace._id);
  res.status(200).json(new ApiResponse(200, data, 'Dashboard data retrieved successfully'));
});
