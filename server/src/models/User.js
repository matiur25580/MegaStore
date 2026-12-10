const mongoose=require('mongoose');
const userSchema=new mongoose.Schema({
  fullName:{type:String,required:true},
  email:{type:String,required:true},
  contact:{type:String,required:true},
  dob:{type:String,required:true},
  password:{type:String,required:true},
  role:{type:String,enum:['Admin','Seller','Customer','DeliveryAgent','SupportAgent','MarketingManager'],required:true},
  uniqueId:{type:String,unique:true},
  tokenVersion:{type:Number,default:0,min:0},
},{timestamps:true});

// A role change invalidates every JWT minted under the previous role.
userSchema.pre('save',function(){
  if(!this.isNew&&this.isModified('role')) this.tokenVersion=(this.tokenVersion||0)+1;
});
function invalidateTokensOnRoleUpdate(){
  const update=this.getUpdate()||{};
  const changesRole=Object.prototype.hasOwnProperty.call(update,'role')
    ||Object.prototype.hasOwnProperty.call(update.$set||{},'role');
  if(changesRole){
    update.$inc={...(update.$inc||{}),tokenVersion:(update.$inc?.tokenVersion||0)+1};
    this.setUpdate(update);
  }
}
userSchema.pre('findOneAndUpdate',invalidateTokensOnRoleUpdate);
userSchema.pre('updateOne',invalidateTokensOnRoleUpdate);
userSchema.index({email:1, role:1},{unique:true});
module.exports=mongoose.model('User',userSchema);
