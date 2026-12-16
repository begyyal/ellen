
# Overview
ellen is a tag-based image storage.  
this is designed with a purpose of sharing/viewing images between a host machine and smart devices through local network.  
**because this project is wip, breaking changes may occur frequently**.  

<img width="1916" height="943" alt="ellen-sample" src="https://github.com/user-attachments/assets/e164d8eb-8f1f-44fb-b67a-35479b0592bf" />

# How to use
1. launch ellen with `npm run dev`.
   - then it hosts the app on `http://[private-ipv4]:4000`.
   - an ip address of a first network interface is used. see [here](./script/start.sh).
2. on `Upload`, you can specify a folder containing images for loading images to ellen.
3. on `Summary`, you can search/edit images with tag condition (including non-tag).

# License
licensed under the Apache 2.0 License with an additional No-AI Training restriction.  
see [LICENSE](LICENSE) for details.
