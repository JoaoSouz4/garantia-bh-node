function getDate(req, res, next){

    try{
        const os = req.body;
        req.osData = os.osData;
        next();
    } catch(e){
        throw new Error("Error in get datas: ")
    }

}

module.exports = {getDate}