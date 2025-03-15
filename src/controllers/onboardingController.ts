import { Request, Response } from 'express';
import User from '../models/User';

// Extend Request interface for authenticated requests
interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    role: string;
    [key: string]: any;
  };
}

/**
 * Complete personal information step
 * @route POST /api/auth/onboarding/personal
 * @access Private
 */
export const completePersonalStep = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { phone, address, city, state, zipCode, emergencyContact } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!phone || !address || !city || !state || !zipCode) {
      res.status(400).json({
        success: false,
        error: 'Please provide all required personal information',
      });
      return;
    }

    // Validate emergency contact
    if (!emergencyContact || !emergencyContact.name || !emergencyContact.phone || !emergencyContact.relationship) {
      res.status(400).json({
        success: false,
        error: 'Please provide complete emergency contact information',
      });
      return;
    }

    // Update user with personal information
    const user = await User.findByIdAndUpdate(
      userId,
      {
        phone,
        address,
        city,
        state,
        zipCode,
        emergencyContact,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Personal information updated successfully',
      data: {
        phone: (user as any).phone,
        address: (user as any).address,
        city: (user as any).city,
        state: (user as any).state,
        zipCode: (user as any).zipCode,
        emergencyContact: (user as any).emergencyContact,
      },
    });
  } catch (error) {
    console.error('Complete personal step error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Complete professional information step
 * @route POST /api/auth/onboarding/professional
 * @access Private
 */
export const completeProfessionalStep = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { degree, certifications, experience, specialties } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!degree || !experience) {
      res.status(400).json({
        success: false,
        error: 'Please provide degree and experience information',
      });
      return;
    }

    // Update user with professional information
    const user = await User.findByIdAndUpdate(
      userId,
      {
        degree,
        certifications: Array.isArray(certifications) ? certifications : [],
        experience,
        specialties: Array.isArray(specialties) ? specialties : [],
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Professional information updated successfully',
      data: {
        degree: (user as any).degree,
        certifications: (user as any).certifications,
        experience: (user as any).experience,
        specialties: (user as any).specialties,
      },
    });
  } catch (error) {
    console.error('Complete professional step error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Complete preferences step
 * @route POST /api/auth/onboarding/preferences
 * @access Private
 */
export const completePreferencesStep = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { shiftPreferences, payRateExpectation, willingToTravel } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!shiftPreferences || !Array.isArray(shiftPreferences) || shiftPreferences.length === 0) {
      res.status(400).json({
        success: false,
        error: 'Please provide shift preferences',
      });
      return;
    }

    // Update user with preferences
    const user = await User.findByIdAndUpdate(
      userId,
      {
        shiftPreferences,
        payRateExpectation: payRateExpectation || 0,
        willingToTravel: Boolean(willingToTravel),
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      data: {
        shiftPreferences: (user as any).shiftPreferences,
        payRateExpectation: (user as any).payRateExpectation,
        willingToTravel: (user as any).willingToTravel,
      },
    });
  } catch (error) {
    console.error('Complete preferences step error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Complete documents step
 * @route POST /api/auth/onboarding/documents
 * @access Private
 */
export const completeDocumentsStep = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    // For now, we'll just mark the documents step as completed
    // In a real implementation, you would handle file uploads here
    const user = await User.findByIdAndUpdate(
      userId,
      {
        // Add any document-related fields here when implementing file uploads
        documentsCompleted: true,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Documents step completed successfully',
      data: {
        message: 'Documents uploaded successfully',
      },
    });
  } catch (error) {
    console.error('Complete documents step error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Sign agreement and complete onboarding
 * @route POST /api/auth/onboarding/agreement
 * @access Private
 */
export const signAgreement = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { signature, agreementType } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!signature) {
      res.status(400).json({
        success: false,
        error: 'Signature is required',
      });
      return;
    }

    // Update user with agreement signature and complete onboarding
    const user = await User.findByIdAndUpdate(
      userId,
      {
        agreementSignature: signature,
        agreementType: agreementType || 'user_agreement',
        agreementSigned: true,
        agreementSignedAt: new Date(),
        onboardingCompleted: true,
        profileCompleted: true,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Agreement signed and onboarding completed successfully',
      data: {
        onboardingCompleted: (user as any).onboardingCompleted,
        agreementSigned: (user as any).agreementSigned,
        profileCompleted: (user as any).profileCompleted,
        agreementSignedAt: (user as any).agreementSignedAt,
      },
    });
  } catch (error) {
    console.error('Sign agreement error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Get onboarding status
 * @route GET /api/auth/onboarding/status
 * @access Private
 */
export const getOnboardingStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    const userObj = user as any;

    // Determine which steps are completed
    const steps = {
      personal: !!(userObj.phone && userObj.address && userObj.city && userObj.state && userObj.zipCode && userObj.emergencyContact?.name),
      professional: !!(userObj.degree && userObj.experience),
      preferences: !!(userObj.shiftPreferences && userObj.shiftPreferences.length > 0),
      documents: true, // For now, assume documents are always completed
      agreement: userObj.agreementSigned || false,
    };

    res.status(200).json({
      success: true,
      data: {
        onboardingCompleted: userObj.onboardingCompleted || false,
        agreementSigned: userObj.agreementSigned || false,
        profileCompleted: userObj.profileCompleted || false,
        steps,
        userData: {
          phone: userObj.phone,
          address: userObj.address,
          city: userObj.city,
          state: userObj.state,
          zipCode: userObj.zipCode,
          emergencyContact: userObj.emergencyContact,
          degree: userObj.degree,
          certifications: userObj.certifications,
          experience: userObj.experience,
          specialties: userObj.specialties,
          shiftPreferences: userObj.shiftPreferences,
          payRateExpectation: userObj.payRateExpectation,
          willingToTravel: userObj.willingToTravel,
          verificationStatus: userObj.verificationStatus,
          backgroundCheckStatus: userObj.backgroundCheckStatus,
        },
      },
    });
  } catch (error) {
    console.error('Get onboarding status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Update profile information
 * @route PUT /api/auth/profile
 * @access Private
 */
export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    // Remove sensitive fields that shouldn't be updated through this endpoint
    delete updateData.password;
    delete updateData.email;
    delete updateData.role;
    delete updateData.loginType;
    delete updateData.googleId;
    delete updateData.appleId;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};