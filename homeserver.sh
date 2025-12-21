
# script to start the HomeServer on the localhost
echo "Usage: ./homeserver.sh {start|stop}"

export JAVA_HOME=/home/govind/HomeServer/jdk1.8.0_101

# Copy the ElasticSearch Configuration file
cp -f /home/govind/HomeServer/SOURCES/ElasticSearch/elasticsearch.yml /home/govind/HomeServer/elasticsearch-2.3.5/config/

if [ "$1" == "start" ]; then
	sudo firewall-cmd --zone=public --add-port=3010/tcp  
	sudo firewall-cmd --zone=public --add-port=3040/tcp  
	sudo firewall-cmd --zone=public --add-port=3000/tcp
	sudo firewall-cmd --zone=public --add-port=9200/tcp
	sudo firewall-cmd --zone=public --add-port=9200/tcp
	elasticsearch-2.3.5/bin/elasticsearch
fi

if [ "$1" == "stop" ]; then
	#Shutdown Elasticsearch here
	# curl -XPOST 'http://localhost:9200/_cluster/nodes/_local/_shutdown'

fi


