const jwt=require('jsonwebtoken');
const User=require('../models/User');

// Verify both the signed claims and the account's current authorization state.
exports.protect=async(req,res,next)=>{
  let claims;
  try{
    const header=req.headers.authorization;
    if(!header||!/^Bearer\s+\S+$/i.test(header)) {
      return res.status(401).json({success:false,message:'No valid token'});
    }
    claims=jwt.verify(header.split(/\s+/)[1],process.env.JWT_SECRET);
  }catch(e){
    return res.status(401).json({success:false,message:'Invalid token'});
  }

  try{
    if(!claims.id||!claims.role) return res.status(401).json({success:false,message:'Invalid token'});
    const user=await User.findById(claims.id);
    const currentVersion=user?.tokenVersion||0;
    const issuedVersion=claims.tokenVersion||0;
    if(!user||user.role!==claims.role||currentVersion!==issuedVersion) {
      return res.status(401).json({success:false,message:'Session expired. Please sign in again.'});
    }
    req.user={...claims,role:user.role,tokenVersion:currentVersion};
    return next();
  }catch(e){
    return next(e);
  }
};
exports.allow=(...roles)=>(req,res,next)=>{
  if(!roles.includes(req.user.role)) return res.status(403).json({success:false,message:'Access denied for '+req.user.role});
  next();
};
